import * as cdk from 'aws-cdk-lib/core';
import {Construct} from 'constructs';
import {Pipeline} from "./pipeline-step2";

export class DemoStackStep2 extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    new Pipeline(this, 'Pipeline1', {
      pipelineName: 'pipeline1'
    });

    new Pipeline(this, 'Pipeline2', {
      pipelineName: 'pipeline2'
    });
  }
}


