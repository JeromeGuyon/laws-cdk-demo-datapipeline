import {Construct} from "constructs";
import {PipelineStage} from "./pipeline-stage-step2";

export interface PipelineStepProps {
  pipelineName: string;
}

export class Pipeline extends Construct {
  constructor(scope: Construct, id: string, props: PipelineStepProps) {
    super(scope, id);

    new PipelineStage(this, 'Landing', {
      stageName: `${props.pipelineName}-landing`
    });

    new PipelineStage(this, 'Raw', {
      stageName: `${props.pipelineName}-raw`
    });

    new PipelineStage(this, 'Std', {
      stageName: `${props.pipelineName}-std`
    });
  }
}