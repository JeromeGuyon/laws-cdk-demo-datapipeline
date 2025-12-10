import * as cdk from 'aws-cdk-lib/core';
import {Construct} from 'constructs';
import {Pipeline, ProjectAlphaPipeline, ProjectBetaPipeline} from "./pipeline-step3";

export class DemoStackStep3 extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    new ProjectAlphaPipeline(this, 'ProjectAlphaPipeline');
    new ProjectBetaPipeline(this, 'ProjectBetaPipeline');
  }
}


