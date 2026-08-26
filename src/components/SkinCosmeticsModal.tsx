import { useState } from 'react';
import { 
  X, 
  Upload, 
  Check, 
  User, 
  Shield, 
  Download,
  Shirt
} from 'lucide-react';
import type { UserAccount, SkinPreset, CapePreset } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface SkinCosmeticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  account: UserAccount;
  onUpdateAccountSkin: (skinUrl: string, model: 'classic' | 'slim', capeUrl?: string) => void;
  onShowToast: (title: string, msg: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

const SKIN_PRESETS: SkinPreset[] = [
  {
    id: 'steve',
    name: 'Classic Steve',
    model: 'classic',
    previewUrl: 'https://minotar.net/skin/MHF_Steve',
    textureUrl: 'https://minotar.net/skin/MHF_Steve',
    category: 'classic',
  },
  {
    id: 'alex',
    name: 'Classic Alex',
    model: 'slim',
    previewUrl: 'https://minotar.net/skin/MHF_Alex',
    textureUrl: 'https://minotar.net/skin/MHF_Alex',
    category: 'classic',
  },
  {
    id: 'cyber_ninja',
    name: 'Cyber Ninja',
    model: 'classic',
    previewUrl: 'https://minotar.net/skin/Ninja',
    textureUrl: 'https://minotar.net/skin/Ninja',
    category: 'cyber',
  },
  {
    id: 'neon_hoodie',
    name: 'Neon Runner',
    model: 'slim',
    previewUrl: 'https://minotar.net/skin/Technoblade',
    textureUrl: 'https://minotar.net/skin/Technoblade',
    category: 'modern',
  },
  {
    id: 'ender_knight',
    name: 'Void Knight',
    model: 'classic',
    previewUrl: 'https://minotar.net/skin/Notch',
    textureUrl: 'https://minotar.net/skin/Notch',
    category: 'fantasy',
  },
  {
    id: 'diamond_warrior',
    name: 'Diamond Champion',
    model: 'classic',
    previewUrl: 'https://minotar.net/skin/Dream',
    textureUrl: 'https://minotar.net/skin/Dream',
    category: 'modern',
  }
];

const CAPE_PRESETS: CapePreset[] = [
  {
    id: 'none',
    name: 'No Cape',
    previewUrl: '',
    textureUrl: '',
  },
  {
    id: 'minecon_2016',
    name: 'Minecon 2016 Enderman',
    previewUrl: 'https://static.wikia.nocookie.net/minecraft_gamepedia/images/6/6c/Minecon_2016_Cape.png',
    textureUrl: 'https://textures.minecraft.net/texture/b0cc08840700447322d953a8e9365e1163a32f65da4577bce67eec95c469c40',
    year: '2016',
  },
  {
    id: 'minecon_2015',
    name: 'Minecon 2015 Iron Golem',
    previewUrl: 'https://static.wikia.nocookie.net/minecraft_gamepedia/images/e/e0/Minecon_2015_Cape.png',
    textureUrl: 'https://textures.minecraft.net/texture/445c9945037abf3c5fa4e6665793e43ee16a782eb9c9b58eeef7e39a3f2d24a6',
    year: '2015',
  },
  {
    id: 'migrator',
    name: 'Mojang Migrator Cape',
    previewUrl: 'https://static.wikia.nocookie.net/minecraft_gamepedia/images/1/17/Migrator_Cape.png',
    textureUrl: 'https://textures.minecraft.net/texture/2340c0e03dd66c11d164f62addcc70609474fe9059e0a92ac8b83ff656e25552',
    year: '2021',
  },
  {
    id: 'vanilla',
    name: 'Vanilla Cape',
    previewUrl: 'https://static.wikia.nocookie.net/minecraft_gamepedia/images/0/07/Vanilla_Cape.png',
    textureUrl: 'https://textures.minecraft.net/texture/99f182ea62f232e01dfdb8204b6b6ec4434237d0c754ca337671abfe6ea3448f',
    year: '2022',
  },
  {
    id: 'cherry',
    name: 'Cherry Blossom Cape',
    previewUrl: 'https://static.wikia.nocookie.net/minecraft_gamepedia/images/3/3f/Cherry_Cape.png',
    textureUrl: 'https://textures.minecraft.net/texture/8844f2b186b5b5ea5b3992b8d0ee5dfef75276e06b3a04efc3d82f3ef27c3eb4',
    year: '2023',
  }
];

export const SkinCosmeticsModal = ({
  isOpen,
  onClose,
  account,
  onUpdateAccountSkin,
  onShowToast,
}: SkinCosmeticsModalProps) => {
  const [activeTab, setActiveTab] = useState<'skins' | 'capes' | 'stealer'>('skins');
  const [selectedSkinUrl, setSelectedSkinUrl] = useState<string>(account.skinUrl || `https://minotar.net/skin/${account.username}`);
  const [skinModel, setSkinModel] = useState<'classic' | 'slim'>(account.skinModel || 'classic');
  const [selectedCapeId, setSelectedCapeId] = useState<string>(account.capeUrl || 'none');
  const [stealUsername, setStealUsername] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  // Handle native Windows file upload
  const handleUploadSkin = async () => {
    soundFx.playClick();
    if (window.electronAPI?.selectSkinFile) {
      try {
        const res = await window.electronAPI.selectSkinFile();
        if (res.success && res.dataUrl) {
          setSelectedSkinUrl(res.dataUrl);
          soundFx.playSuccess();
          onShowToast('Skin Loaded', 'Custom skin loaded from disk.', 'success');
        }
      } catch (e: any) {
        onShowToast('Upload Error', e.message || 'Failed to read skin file.', 'error');
      }
    } else {
      // Browser fallback file picker
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/png';
      input.onchange = (e: any) => {
        const file = e.target?.files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            setSelectedSkinUrl(reader.result as string);
            soundFx.playSuccess();
            onShowToast('Skin Loaded', `Loaded ${file.name}`, 'success');
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
    }
  };

  // Handle username skin steal
  const handleStealSkin = () => {
    if (!stealUsername.trim()) return;
    soundFx.playClick();
    const url = `https://minotar.net/skin/${stealUsername.trim()}`;
    setSelectedSkinUrl(url);
    soundFx.playSuccess();
    onShowToast('Skin Retrieved', `Cloned skin from ${stealUsername}.`, 'success');
  };

  // Save changes
  const handleSave = async () => {
    soundFx.playClick();
    setIsProcessing(true);
    try {
      if (window.electronAPI?.saveCustomSkin && selectedSkinUrl.startsWith('data:')) {
        await window.electronAPI.saveCustomSkin({
          username: account.username,
          dataUrl: selectedSkinUrl,
          model: skinModel,
        });
      }
      onUpdateAccountSkin(selectedSkinUrl, skinModel, selectedCapeId === 'none' ? undefined : selectedCapeId);
      soundFx.playSuccess();
      onShowToast('Cosmetics Updated', `Skin & capes saved for ${account.username}.`, 'success');
      onClose();
    } catch (e: any) {
      onShowToast('Save Error', e.message || 'Failed to save cosmetics.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-[#0e0710]/85 backdrop-blur-md transition-opacity"
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-2xl glass-modal rounded-[28px] p-6 shadow-2xl z-10 space-y-5 border border-white/[0.08] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-[#ff7a3d]/20 border border-[#ff7a3d]/40 flex items-center justify-center text-[#ff7a3d]">
              <Shirt className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-black text-[#fff3e8] tracking-tight font-sans-ui">
                Player Skins & Cosmetics Studio
              </h2>
              <span className="text-[10px] text-[#8a6577] font-mono">
                Customizing: <span className="text-[#ffb648] font-bold">{account.username}</span> ({account.type.toUpperCase()})
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="h-8 w-8 rounded-xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.06] text-[#cda3ae] hover:text-[#fff3e8] flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Layout: Left 3D/2D Visualizer + Right Cosmetics Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left Column: Skin & Cape Preview Stage */}
          <div className="md:col-span-5 flex flex-col items-center justify-between p-4 rounded-2xl bg-[#170f1a] border border-white/[0.06] relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#ff7a3d]/10 via-transparent to-[#6c8bff]/10 pointer-events-none" />

            <div className="w-full flex items-center justify-between z-10">
              <span className="text-[9px] font-mono font-bold text-[#8a6577] uppercase tracking-wider">
                Model: {skinModel.toUpperCase()}
              </span>
              <div className="flex items-center gap-1 bg-[#241528] p-0.5 rounded-lg border border-white/[0.04]">
                <button
                  onClick={() => setSkinModel('classic')}
                  className={`px-2 py-0.5 rounded text-[9px] font-bold font-sans-ui transition-all ${
                    skinModel === 'classic' ? 'bg-[#ff7a3d] text-[#170f1a]' : 'text-[#8a6577] hover:text-[#cda3ae]'
                  }`}
                >
                  Classic
                </button>
                <button
                  onClick={() => setSkinModel('slim')}
                  className={`px-2 py-0.5 rounded text-[9px] font-bold font-sans-ui transition-all ${
                    skinModel === 'slim' ? 'bg-[#ff7a3d] text-[#170f1a]' : 'text-[#8a6577] hover:text-[#cda3ae]'
                  }`}
                >
                  Slim (Alex)
                </button>
              </div>
            </div>

            {/* Avatar / Skin Body Render */}
            <div className="py-6 flex flex-col items-center justify-center z-10">
              <div className="relative group">
                <img
                  src={`https://minotar.net/armor/body/${account.username}/140.png`}
                  alt="Player Skin"
                  className="h-44 object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)] group-hover:scale-105 transition-transform"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://minotar.net/armor/body/MHF_Steve/140.png';
                  }}
                />
              </div>

              <div className="mt-3 flex items-center gap-2 px-3 py-1 rounded-full bg-[#241528] border border-white/[0.06]">
                <User className="h-3 w-3 text-[#ff7a3d]" />
                <span className="text-[11px] font-bold text-[#fff3e8] font-sans-ui">{account.username}</span>
              </div>
            </div>

            {/* Upload Button Shortcut */}
            <button
              onClick={handleUploadSkin}
              className="w-full h-8 px-3 rounded-xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.06] text-[#fff3e8] text-xs font-bold font-sans-ui flex items-center justify-center gap-2 block-hover transition-all z-10"
            >
              <Upload className="h-3.5 w-3.5 text-[#ff7a3d]" />
              <span>Upload Custom .PNG</span>
            </button>
          </div>

          {/* Right Column: Presets, Capes, and Username Stealer */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-4">
            {/* Top Switcher Tabs */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#241528] border border-white/[0.06]">
              <button
                onClick={() => {
                  soundFx.playClick();
                  setActiveTab('skins');
                }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold font-sans-ui transition-all ${
                  activeTab === 'skins'
                    ? 'bg-[#3a2138] text-[#fff3e8] border border-[#ff7a3d]/40 shadow-sm'
                    : 'text-[#8a6577] hover:text-[#cda3ae]'
                }`}
              >
                Preset Skins
              </button>

              <button
                onClick={() => {
                  soundFx.playClick();
                  setActiveTab('capes');
                }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold font-sans-ui transition-all ${
                  activeTab === 'capes'
                    ? 'bg-[#3a2138] text-[#fff3e8] border border-[#ff7a3d]/40 shadow-sm'
                    : 'text-[#8a6577] hover:text-[#cda3ae]'
                }`}
              >
                Capes & Banners
              </button>

              <button
                onClick={() => {
                  soundFx.playClick();
                  setActiveTab('stealer');
                }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold font-sans-ui transition-all ${
                  activeTab === 'stealer'
                    ? 'bg-[#3a2138] text-[#fff3e8] border border-[#ff7a3d]/40 shadow-sm'
                    : 'text-[#8a6577] hover:text-[#cda3ae]'
                }`}
              >
                Fetch by Name
              </button>
            </div>

            {/* TAB 1: PRESET SKINS */}
            {activeTab === 'skins' && (
              <div className="grid grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {SKIN_PRESETS.map((preset) => {
                  const isSelected = selectedSkinUrl === preset.textureUrl;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => {
                        soundFx.playClick();
                        setSelectedSkinUrl(preset.textureUrl);
                        setSkinModel(preset.model);
                      }}
                      className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all ${
                        isSelected
                          ? 'bg-[#3a2138] border-[#ff7a3d] shadow-sm'
                          : 'bg-[#241528] border-white/[0.04] hover:border-white/[0.1]'
                      }`}
                    >
                      <img
                        src={`https://minotar.net/helm/${preset.id === 'steve' ? 'MHF_Steve' : preset.id === 'alex' ? 'MHF_Alex' : preset.name.replace(/\s/g, '')}/48.png`}
                        alt={preset.name}
                        className="h-10 w-10 rounded-lg bg-[#170f1a] object-cover mb-1.5"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://minotar.net/helm/MHF_Steve/48.png';
                        }}
                      />
                      <span className="text-[10px] font-bold text-[#fff3e8] font-sans-ui truncate w-full">
                        {preset.name}
                      </span>
                      <span className="text-[8px] font-mono text-[#8a6577] uppercase mt-0.5">
                        {preset.model}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB 2: CAPES */}
            {activeTab === 'capes' && (
              <div className="grid grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {CAPE_PRESETS.map((cape) => {
                  const isSelected = selectedCapeId === cape.id;
                  return (
                    <button
                      key={cape.id}
                      onClick={() => {
                        soundFx.playClick();
                        setSelectedCapeId(cape.id);
                      }}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'bg-[#3a2138] border-[#ff7a3d] shadow-sm'
                          : 'bg-[#241528] border-white/[0.04] hover:border-white/[0.1]'
                      }`}
                    >
                      <div className="h-9 w-7 rounded bg-[#170f1a] border border-white/[0.06] flex items-center justify-center flex-shrink-0">
                        {cape.id === 'none' ? (
                          <X className="h-4 w-4 text-[#8a6577]" />
                        ) : (
                          <Shield className="h-4 w-4 text-[#ffb648]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold text-[#fff3e8] font-sans-ui block truncate">
                          {cape.name}
                        </span>
                        {cape.year && (
                          <span className="text-[9px] font-mono text-[#8a6577]">Official {cape.year}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB 3: USERNAME STEALER */}
            {activeTab === 'stealer' && (
              <div className="p-3.5 rounded-2xl bg-[#241528] border border-white/[0.06] space-y-3">
                <p className="text-xs text-[#cda3ae]">
                  Enter any Minecraft Java edition player username to automatically fetch and clone their skin texture.
                </p>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={stealUsername}
                    onChange={(e) => setStealUsername(e.target.value)}
                    placeholder="e.g. Technoblade, Dream, DanTDM..."
                    className="h-9 px-3 flex-1 text-xs bg-[#170f1a] border border-white/[0.08] rounded-xl text-[#fff3e8] placeholder-[#8a6577] focus:outline-none focus:border-[#ff7a3d]"
                  />
                  <button
                    onClick={handleStealSkin}
                    className="h-9 px-4 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] text-[#170f1a] text-xs font-bold font-sans-ui block-hover transition-all flex items-center gap-1.5"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Fetch</span>
                  </button>
                </div>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/[0.06]">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#241528] hover:bg-[#3a2138] text-[#cda3ae] hover:text-[#fff3e8] text-xs font-bold font-sans-ui transition-all"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={isProcessing}
                className="px-6 py-2 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] text-[#170f1a] text-xs font-black uppercase tracking-wider block-hover transition-all flex items-center gap-2 shadow-md"
              >
                <Check className="h-4 w-4" />
                <span>Save Cosmetics</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
