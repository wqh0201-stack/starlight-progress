import {Composition} from 'remotion';
import {StarlightProgressDemo} from './compositions/StarlightProgressDemo';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="StarlightProgress"
      component={StarlightProgressDemo}
      durationInFrames={450}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
