#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { DemoStackStep1 } from '../lib/demo-stack-step1';
import {DemoStackStep2} from "../lib/demo-stack-step2";
import {DemoStackStep3} from "../lib/demo-stack-step3";
import {DemoStackStep4} from "../lib/demo-stack-step4";

const app = new cdk.App();
// new DemoStackStep1(app, 'DemoStackStep1', {});
// new DemoStackStep2(app, 'DemoStackStep2', {});
// new DemoStackStep3(app, 'DemoStackStep3', {});
new DemoStackStep4(app, 'DemoStackStep4', {});