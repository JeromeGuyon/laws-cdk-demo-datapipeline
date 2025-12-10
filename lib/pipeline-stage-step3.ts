import {Construct} from "constructs";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as cdk from "aws-cdk-lib/core";
import * as glue from "aws-cdk-lib/aws-glue";
import * as athena from "aws-cdk-lib/aws-athena";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as iam from "aws-cdk-lib/aws-iam";

export interface PipelineStageProps {
  stageName: string;
}

export class PipelineStage extends Construct {
  public readonly databaseBucket: s3.Bucket;
  public readonly database: glue.CfnDatabase;
  public readonly athenaOutputBucket: s3.Bucket;
  public readonly workGroup: athena.CfnWorkGroup;

  constructor(scope: Construct, id: string, props: PipelineStageProps) {
    super(scope, id);

    // Create a Glue Database and its S3 Bucket
    this.databaseBucket = new s3.Bucket(this, 'DatabaseBucket', {});

    this.database = new glue.CfnDatabase(this, 'Database', {
      catalogId: cdk.Aws.ACCOUNT_ID,
      databaseInput: {
        name: `db_${props.stageName}`,
        locationUri: this.databaseBucket.s3UrlForObject()
      },
    });

    // Create a workgroup Athena
    this.athenaOutputBucket = new s3.Bucket(this, 'AthenaOutputBucket', {});
    //expire objects after 1 day
    this.athenaOutputBucket.addLifecycleRule({
      expiration: cdk.Duration.days(1)
    });

    // add athena workgroup
    this.workGroup = new athena.CfnWorkGroup(this, 'AthenaWorkgroup', {
      name: `workgroup-${props.stageName}`,
      workGroupConfiguration: {
        resultConfiguration: {
          outputLocation: this.athenaOutputBucket.s3UrlForObject()
        }
      }
    });


  }

  public grantReadOnDatabase(lambda: lambda.IFunction) {
    this.databaseBucket.grantRead(lambda);
    // Grant Glue permissions for Athena to access database and tables
    lambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['glue:GetDatabase', 'glue:GetTable', 'glue:GetTables', 'glue:GetPartitions', 'glue:CreateTable', 'glue:UpdateTable', 'glue:BatchCreatePartition', 'glue:DeleteTable'],
      resources: [
        cdk.Arn.format({
          service: 'glue',
          resource: 'catalog'
        }, cdk.Stack.of(this)),
        cdk.Arn.format({
          service: 'glue',
          resource: 'database',
          resourceName: this.database.ref
        }, cdk.Stack.of(this)),
        cdk.Arn.format({
          service: 'glue',
          resource: 'table',
          resourceName: `${this.database.ref}/*`
        }, cdk.Stack.of(this))
      ]
    }));
  }

  public grantReadWriteExecute(lambda: lambda.IFunction) {
    this.databaseBucket.grantReadWrite(lambda);
    this.athenaOutputBucket.grantReadWrite(lambda);

    //grant execute Athena query
    lambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['athena:StartQueryExecution', 'athena:GetQueryExecution', 'athena:GetQueryResults', 'athena:GetWorkGroup'],
      resources: [
        cdk.Arn.format({
          service: 'athena',
          resource: 'workgroup',
          resourceName: this.workGroup.name
        }, cdk.Stack.of(this))
      ]
    }));

    // Grant Glue permissions for Athena to access database and tables
    lambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['glue:GetDatabase', 'glue:GetTable', 'glue:GetTables', 'glue:GetPartitions', 'glue:CreateTable', 'glue:UpdateTable', 'glue:BatchCreatePartition', 'glue:DeleteTable'],
      resources: [
        cdk.Arn.format({
          service: 'glue',
          resource: 'catalog'
        }, cdk.Stack.of(this)),
        cdk.Arn.format({
          service: 'glue',
          resource: 'database',
          resourceName: this.database.ref
        }, cdk.Stack.of(this)),
        cdk.Arn.format({
          service: 'glue',
          resource: 'table',
          resourceName: `${this.database.ref}/*`
        }, cdk.Stack.of(this))
      ]
    }));
  }
}