import * as cdk from 'aws-cdk-lib/core';
import {Construct} from 'constructs';
import {PipelineStage} from "./pipeline-stage-step1";

export class DemoStackStep1 extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    new PipelineStage(this, 'Landing', {
      stageName: 'landing'
    });

    new PipelineStage(this, 'Raw', {
      stageName: 'raw'
    });

    new PipelineStage(this, 'Std', {
      stageName: 'std'
    });
  }
}


