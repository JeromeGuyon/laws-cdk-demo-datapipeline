import {Construct} from "constructs";
import {PipelineStage} from "./pipeline-stage-step3";
import * as lambda from 'aws-cdk-lib/aws-lambda';

export interface PipelineStepProps {
  pipelineName: string;
}

export abstract class Pipeline extends Construct {
  public readonly landingStage: PipelineStage;
  public readonly rawStage: PipelineStage;
  public readonly stdStage: PipelineStage;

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
  }

  protected abstract createToLandingFunction(): lambda.IFunction;
  protected abstract createLandingToRawFunction(): lambda.IFunction;
  protected abstract createRawToStdFunction(): lambda.IFunction;
}

export class ProjectAlphaPipeline extends Pipeline {
  constructor(scope: Construct, id: string) {
    super(scope, id, {
      pipelineName: 'alpha',
    });
  }

  protected createToLandingFunction(): lambda.IFunction {
    return new lambda.Function(this, 'ToLandingFunction', {
      runtime: lambda.Runtime.NODEJS_LATEST,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`exports.handler = function(event, ctx, cb) { return cb(null, "done"); }`)
    });
  }

  protected createLandingToRawFunction(): lambda.IFunction {
    return new lambda.Function(this, 'LandingToRaw', {
      runtime: lambda.Runtime.NODEJS_LATEST,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`exports.handler = function(event, ctx, cb) { return cb(null, "done"); }`)
    });
  }

  protected createRawToStdFunction(): lambda.IFunction {
    return new lambda.Function(this, 'RawToStd', {
      runtime: lambda.Runtime.NODEJS_LATEST,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`exports.handler = function(event, ctx, cb) { return cb(null, "done"); }`)
    });
  }
}

export class ProjectBetaPipeline extends Pipeline {
  constructor(scope: Construct, id: string) {
    super(scope, id, {
      pipelineName: 'beta',
    });
  }

  protected createToLandingFunction(): lambda.IFunction {
    return new lambda.Function(this, 'ToLandingFunction', {
      runtime: lambda.Runtime.NODEJS_LATEST,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`exports.handler = function(event, ctx, cb) { return cb(null, "done"); }`)
    });
  }

  protected createLandingToRawFunction(): lambda.IFunction {
    return new lambda.Function(this, 'LandingToRaw', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`exports.handler = function(event, ctx, cb) { return cb(null, "done"); }`)
    });
  }

  protected createRawToStdFunction(): lambda.IFunction {
    return new lambda.Function(this, 'RawToStd', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`exports.handler = function(event, ctx, cb) { return cb(null, "done"); }`)
    });
  }
}