import {Config} from '@remotion/cli/config';

// The machine already has Chrome; reuse it instead of downloading a headless shell.
Config.setBrowserExecutable(
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
);
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setCrf(18);
Config.setPixelFormat('yuv420p');
Config.setChromiumOpenGlRenderer('angle');
