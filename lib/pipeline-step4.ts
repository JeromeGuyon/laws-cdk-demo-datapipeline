import {Construct} from "constructs";
import {PipelineStage} from "./pipeline-stage-step4";
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as path from 'path';

export interface PipelineStepProps {
  pipelineName: string;
}

export abstract class Pipeline extends Construct {
  public readonly landingStage: PipelineStage;
  public readonly rawStage: PipelineStage;
  public readonly stdStage: PipelineStage;
  public readonly executions: dynamodb.ITableV2;

  constructor(scope: Construct, id: string, props: PipelineStepProps) {
    super(scope, id);

    this.landingStage = new PipelineStage(this, 'Landing', {
      stageName: `${props.pipelineName}-landing`
    });
    this.rawStage = new PipelineStage(this, 'Raw', {
      stageName: `${props.pipelineName}-raw`
    });
    this.stdStage = new PipelineStage(this, 'Std', {
      stageName: `${props.pipelineName}-std`
    });
    this.executions = new dynamodb.TableV2(this, 'ExecutionsTable', {
      partitionKey: {
        name: 'id',
        type: dynamodb.AttributeType.STRING
      },
      billing: dynamodb.Billing.onDemand(),
    });

    this.setupFunction();
  }

  private setupFunction(): void {
    const toLanding = this.createToLandingFunction();
    this.landingStage.grantReadWriteExecute(toLanding);

    const landingToRaw = this.createLandingToRawFunction();
    this.landingStage.grantReadOnDatabase(landingToRaw);
    this.rawStage.grantReadWriteExecute(landingToRaw);

    const rawToStd = this.createRawToStdFunction();
    this.rawStage.grantReadOnDatabase(rawToStd);
    this.stdStage.grantReadWriteExecute(rawToStd);

    this.executions.grantReadWriteData(toLanding);
    this.executions.grantReadWriteData(landingToRaw);
    this.executions.grantReadWriteData(rawToStd);

    toLanding.addEnvironment('EXECUTIONS_TABLE', this.executions.tableName);
    landingToRaw.addEnvironment('EXECUTIONS_TABLE', this.executions.tableName);
    rawToStd.addEnvironment('EXECUTIONS_TABLE', this.executions.tableName);
  }

  protected abstract createToLandingFunction(): lambda.Function;
  protected abstract createLandingToRawFunction(): lambda.Function;
  protected abstract createRawToStdFunction(): lambda.Function;
}

export class ProjectAlphaPipeline extends Pipeline {
  constructor(scope: Construct, id: string) {
    super(scope, id, {
      pipelineName: 'alpha',
    });
  }

  protected createToLandingFunction(): lambda.Function {
    return new nodejs.NodejsFunction(this, 'ToLandingFunction', {
      runtime: lambda.Runtime.NODEJS_LATEST,
      entry: path.join(__dirname, './lambdas/alpha/to-landing.ts')
    });
  }

  protected createLandingToRawFunction(): lambda.Function {
    return new nodejs.NodejsFunction(this, 'LandingToRaw', {
      runtime: lambda.Runtime.NODEJS_LATEST,
      entry: path.join(__dirname, './lambdas/alpha/landing-to-raw.ts')
    });
  }

  protected createRawToStdFunction(): lambda.Function {
    return new nodejs.NodejsFunction(this, 'RawToStd', {
      runtime: lambda.Runtime.NODEJS_LATEST,
      entry: path.join(__dirname, './lambdas/alpha/raw-to-std.ts')
    });
  }
}

export class ProjectBetaPipeline extends Pipeline {
  constructor(scope: Construct, id: string) {
    super(scope, id, {
      pipelineName: 'beta',
    });
  }

  protected createToLandingFunction(): lambda.Function {
    return new nodejs.NodejsFunction(this, 'ToLandingFunction', {
      runtime: lambda.Runtime.NODEJS_LATEST,
      entry: path.join(__dirname, './lambdas/beta/to-landing.ts')
    });
  }

  protected createLandingToRawFunction(): lambda.Function {
    return new nodejs.NodejsFunction(this, 'LandingToRaw', {
      runtime: lambda.Runtime.NODEJS_LATEST,
      entry: path.join(__dirname, './lambdas/beta/landing-to-raw.ts')
    });
  }

  protected createRawToStdFunction(): lambda.Function {
    return new nodejs.NodejsFunction(this, 'RawToStd', {
      runtime: lambda.Runtime.NODEJS_LATEST,
      entry: path.join(__dirname, './lambdas/beta/raw-to-std.ts')
    });
  }
}