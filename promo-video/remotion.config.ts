// Settings for `remotion studio` and `remotion render`. The scripts in scripts/ set their own options.
import { Config } from '@remotion/cli/config';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const sharedChrome =
  process.env.REMOTION_CHROME_EXECUTABLE ??
  join(homedir(), '.cache', 'remotion', 'chrome-headless-shell', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');

if (existsSync(sharedChrome)) {
  Config.setBrowserExecutable(sharedChrome);
}

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
