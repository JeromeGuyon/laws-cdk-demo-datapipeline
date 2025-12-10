import {BaseProcessHandler} from '../base-process-handler';

class LandingToRawHandler extends BaseProcessHandler {
  protected async process(event: any, context: any): Promise<void> {
    // Landing to raw processing logic
    console.log('Processing landing to raw stage');
  }
}

export const handler = (event: any, context: any) => new LandingToRawHandler().handler(event, context);