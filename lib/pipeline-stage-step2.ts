import {Construct} from "constructs";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as cdk from "aws-cdk-lib/core";
import * as glue from "aws-cdk-lib/aws-glue";
import * as athena from "aws-cdk-lib/aws-athena";


export interface PipelineStageProps {
  stageName: string;
}

export class PipelineStage extends Construct {
  constructor(scope: Construct, id: string, props: PipelineStageProps) {
    super(scope, id);

    // Create a Glue Database and its S3 Bucket
    const databaseBucket = new s3.Bucket(this, 'DatabaseBucket', {});

    new glue.CfnDatabase(this, 'Database', {
      catalogId: cdk.Aws.ACCOUNT_ID,
      databaseInput: {
        name: `db_${props.stageName}`,
        locationUri: databaseBucket.s3UrlForObject()
      },
    });

    // Create a workgroup Athena
    const athenaOutputBucket = new s3.Bucket(this, 'AthenaOutputBucket', {});
    //expire objects after 1 day
    athenaOutputBucket.addLifecycleRule({
      expiration: cdk.Duration.days(1)
    });

    // add athena workgroup
    new athena.CfnWorkGroup(this, 'AthenaWorkgroup', {
      name: `workgroup-${props.stageName}`,
      workGroupConfiguration: {
        resultConfiguration: {
          outputLocation: athenaOutputBucket.s3UrlForObject()
        }
      }
    });
  }
}