
import React, { useState } from 'react';
import { useGlobalState } from '../context/GlobalStateContext';
import { generateImage } from '../services/geminiService';
import { GeneratedImage, User } from '../types';
import toast from 'react-hot-toast';
import { SkeletalGrid } from '../components/SkeletalLoader';
import { DownloadIcon, DeleteIcon, PaletteIcon } from '../components/icons';

const UserDashboard: React.FC = () => {
    const { currentUser, dispatch } = useGlobalState();
    const [prompt, setPrompt] = useState('');
    const [negativePrompt, setNegativePrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [stylePreset, setStylePreset] = useState('photorealistic');
    const [isLoading, setIsLoading] = useState(false);
    const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);

    const aspectRatios = ["1:1", "3:4", "4:3", "9:16", "16:9"];
    const stylePresets = {
        'none': '',
        'photorealistic': 'photorealistic, 8k, hyper-detailed, sharp focus',
        'anime': 'anime style, vibrant colors, cinematic lighting',
        'fantasy': 'fantasy art, epic, detailed, magical',
        'cyberpunk': 'cyberpunk style, neon lighting, futuristic city',
        'watercolor': 'watercolor painting, soft, blended colors',
    };

    const handleGenerate = async () => {
        if (!prompt) {
            toast.error("Please enter a prompt.");
            return;
        }
        if (currentUser && currentUser.credits < 1) {
            toast.error("You don't have enough credits to generate an image.");
            return;
        }

        setIsLoading(true);
        try {
            const fullPrompt = `${prompt}, ${stylePresets[stylePreset as keyof typeof stylePresets]}${negativePrompt ? `, negative prompt: ${negativePrompt}` : ''}`;
            
            const imageUrl = await generateImage(fullPrompt, aspectRatio);
            
            const newImage: GeneratedImage = {
                id: `img-${Date.now()}`,
                url: imageUrl,
                prompt: prompt,
                createdAt: new Date().toISOString()
            };
            setGeneratedImages(prev => [newImage, ...prev]);

            dispatch({ type: 'UPDATE_USER', payload: { ...currentUser as User, credits: (currentUser?.credits || 0) - 1 } });
            toast.success("Image generated successfully!");
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = (id: string) => {
        setGeneratedImages(prev => prev.filter(img => img.id !== id));
        toast.success("Image deleted from session.");
    };

    const handleDownload = (url: string, prompt: string) => {
        const link = document.createElement('a');
        link.href = url;
        link.download = `${prompt.slice(0, 30).replace(/\s+/g, '_')}.jpeg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Image Generation</h1>
                <p className="text-gray-400 mt-1">Create stunning visuals with the power of AI.</p>
            </div>
            
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="col-span-1 md:col-span-2">
                        <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">Prompt</label>
                        <textarea
                            id="prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., A majestic lion wearing a crown, cinematic lighting"
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:ring-brand-500 focus:border-brand-500 transition"
                            rows={3}
                        />
                    </div>
                     <div>
                        <label htmlFor="negativePrompt" className="block text-sm font-medium text-gray-300 mb-2">Negative Prompt (Optional)</label>
                        <input
                            id="negativePrompt"
                            type="text"
                            value={negativePrompt}
                            onChange={(e) => setNegativePrompt(e.target.value)}
                            placeholder="e.g., blurry, watermark, ugly"
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:ring-brand-500 focus:border-brand-500 transition"
                        />
                    </div>
                     <div>
                        <label htmlFor="style" className="block text-sm font-medium text-gray-300 mb-2">Style Preset</label>
                        <select
                            id="style"
                            value={stylePreset}
                            onChange={(e) => setStylePreset(e.target.value)}
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:ring-brand-500 focus:border-brand-500 transition"
                        >
                            {Object.entries(stylePresets).map(([key, value]) => (
                                <option key={key} value={key} className="capitalize">{key.replace('_', ' ')}</option>
                            ))}
                        </select>
                    </div>
                     <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
                        <div className="grid grid-cols-5 gap-3">
                            {aspectRatios.map(ratio => (
                                <button
                                    key={ratio}
                                    onClick={() => setAspectRatio(ratio)}
                                    className={`py-2 px-4 rounded-lg font-medium transition ${aspectRatio === ratio ? 'bg-brand-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'}`}
                                >
                                    {ratio}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                 <div className="mt-6">
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Generating...
                            </>
                        ) : (
                           <> <PaletteIcon className="h-5 w-5"/> Generate (1 Credit)</>
                        )}
                    </button>
                </div>
            </div>

            <div>
                <h2 className="text-2xl font-bold text-white mb-4">Your Session Gallery</h2>
                {generatedImages.length === 0 && !isLoading ? (
                    <div className="text-center py-12 bg-gray-800 rounded-lg">
                        <p className="text-gray-400">Your generated images will appear here.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {isLoading && <SkeletalGrid count={1} />}
                        {generatedImages.map(image => (
                            <div key={image.id} className="group relative aspect-square bg-gray-700 rounded-lg overflow-hidden">
                                <img src={image.url} alt={image.prompt} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex flex-col justify-end p-4">
                                    <p className="text-white text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-4 group-hover:translate-y-0 truncate">{image.prompt}</p>
                                    <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-4 group-hover:translate-y-0">
                                        <button onClick={() => handleDownload(image.url, image.prompt)} className="bg-brand-600 hover:bg-brand-700 text-white p-2 rounded-full"><DownloadIcon className="h-4 w-4" /></button>
                                        <button onClick={() => handleDelete(image.id)} className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full"><DeleteIcon className="h-4 w-4" /></button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserDashboard;
