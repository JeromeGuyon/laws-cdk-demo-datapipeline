import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';

export abstract class BaseProcessHandler {
  private dynamoClient = new DynamoDBClient({});
  private tableName = process.env.EXECUTIONS_TABLE!;

  protected async logExecution(id: string, status: 'STARTED' | 'SUCCESS' | 'ERROR', error?: string) {
    await this.dynamoClient.send(new PutItemCommand({
      TableName: this.tableName,
      Item: {
        id: { S: id },
        status: { S: status },
        timestamp: { S: new Date().toISOString() },
        ...(error && { error: { S: error } })
      }
    }));
  }

  async handler(event: any, context: any) {
    const executionId = context.awsRequestId;

    try {
      await this.logExecution(executionId, 'STARTED');
      await this.process(event, context);
      await this.logExecution(executionId, 'SUCCESS');
    } catch (error) {
      await this.logExecution(executionId, 'ERROR', error instanceof Error ? error.message : String(error));
      throw error;
    }
  }

  protected abstract process(event: any, context: any): Promise<void>;
}