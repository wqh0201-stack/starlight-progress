import {Composition} from 'remotion';
import {StarlightProgressDemo} from './compositions/StarlightProgressDemo';
import {StarlightStripDemo} from './compositions/StarlightStripDemo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="StarlightStrip"
        component={StarlightStripDemo}
        durationInFrames={540}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="StarlightProgressBar"
        component={StarlightProgressDemo}
        durationInFrames={450}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
