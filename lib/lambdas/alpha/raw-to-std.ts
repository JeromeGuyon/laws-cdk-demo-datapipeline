import { BaseProcessHandler } from '../base-process-handler';

class RawToStdHandler extends BaseProcessHandler {
  protected async process(event: any, context: any): Promise<void> {
    // Raw to std processing logic
    console.log('Processing raw to std stage');
  }
}

export const handler = (event: any, context: any) => new RawToStdHandler().handler(event, context);