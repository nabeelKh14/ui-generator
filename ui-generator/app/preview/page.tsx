import Link from 'next/link';
import { PlayerWrapper } from './PlayerWrapper';
import { RenderButton } from './RenderButton';
import { VideoDropdown } from './VideoDropdown';

export default async function Preview({ searchParams }: { searchParams: Promise<{ audio?: string; transcript?: string }> }) {
  const params = await searchParams;
  const audio = params.audio;
  const transcript = params.transcript;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-8">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Preview Your Video</h1>
        
        <VideoDropdown />
        
        {audio && transcript ? (
          <>
            <p className="text-gray-600 mb-8">
              Audio File: <span className="font-mono text-blue-600">{audio}</span><br/>
              Transcript File: <span className="font-mono text-blue-600">{transcript}</span>
            </p>
            <PlayerWrapper audioFile={audio} transcriptFile={transcript} />
          </>
        ) : (
          <div className="aspect-video bg-black rounded-xl mb-8 flex items-center justify-center text-white/50">
            Select a video from the dropdown or generate a new one...
          </div>
        )}

        <div className="flex justify-between items-center mt-8">
          <Link href="/">
            <button className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors">
              Back to home
            </button>
          </Link>
          
          {audio && transcript && (
            <RenderButton audioFile={audio} transcriptFile={transcript} />
          )}
        </div>
      </div>
    </div>
  );
}
