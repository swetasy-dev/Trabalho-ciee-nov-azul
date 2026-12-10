import {Config} from '@remotion/cli/config';

// Saída final: MP4 (H.264) + AAC, 1920x1080, 30 fps (definidos em src/Root.tsx)
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(18);
Config.setPixelFormat('yuv420p');
Config.setAudioCodec('aac');
Config.setAudioBitrate('192k');
Config.setOverwriteOutput(true);
Config.setConcurrency(4);

// Usa o Chromium local se existir (ambientes sem acesso à internet).
// Se você está no seu computador, pode apagar esta linha: o Remotion baixa o navegador sozinho.
import fs from 'fs';
const LOCAL_SHELL = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(LOCAL_SHELL)) {
  Config.setBrowserExecutable(LOCAL_SHELL);
}
