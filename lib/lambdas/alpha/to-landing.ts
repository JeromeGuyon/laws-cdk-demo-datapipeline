import { BaseProcessHandler } from '../base-process-handler';

class ToLandingHandler extends BaseProcessHandler {
  protected async process(event: any, context: any): Promise<void> {
    // Landing processing logic
    console.log('Processing to landing stage');
  }
}

export const handler = (event: any, context: any) => new ToLandingHandler().handler(event, context);