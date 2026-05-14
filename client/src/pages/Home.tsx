import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Music, BarChart3, Settings, LogOut, Play, Pause, Star, Trophy,
  Download, Upload, ChevronLeft, History, Plus, Check, Loader2, User, Music2
} from "lucide-react";
import { useState, useRef, useCallback, useEffect } from "react";
import { trpc } from "@/lib/trpc";

type Page = "home" | "songs" | "song-detail" | "ranking" | "history" | "admin";

interface NicknameSession {
  userId: number;
  nickname: string;
  role?: string;
}

export default function Home() {
  const [session, setSession] = useState<NicknameSession | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [nicknameInput, setNicknameInput] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [selectedSongId, setSelectedSongId] = useState<number | null>(null);
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null);
  const [selectedHistoryPeriodId, setSelectedHistoryPeriodId] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingSongId, setPlayingSongId] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const loginMutation = trpc.auth.nicknameLogin.useMutation();
  const { data: nicknameMe } = trpc.auth.nicknameMe.useQuery();

  // 初始化：从服务端检查 session
  useEffect(() => {
    if (nicknameMe !== undefined) {
      if (nicknameMe) {
        setSession({ userId: nicknameMe.userId, nickname: nicknameMe.nickname });
      }
      setSessionLoading(false);
    }
  }, [nicknameMe]);

  const handleLogin = async () => {
    const name = nicknameInput.trim();
    if (!name) { toast.warning("请输入您的姓名"); return; }
    if (name.length > 20) { toast.warning("姓名不超过20个字"); return; }
    setLoginLoading(true);
    try {
      const result = await loginMutation.mutateAsync({ nickname: name });
      setSession({ userId: result.userId, nickname: result.nickname, role: result.role });
      toast.success(`欢迎，${name}！`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "登录失败，请重试");
    } finally {
      setLoginLoading(false);
    }
  };

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => { setSession(null); setCurrentPage("home"); stopAudio(); },
  });

  const playAudio = useCallback((songId: number, audioUrl: string) => {
    if (playingSongId === songId && isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      return;
    }
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ""; }
    const audio = new Audio(audioUrl);
    audio.onended = () => { setIsPlaying(false); setPlayingSongId(null); };
    audio.onerror = () => { toast.error("音频播放失败，请检查文件格式"); setIsPlaying(false); setPlayingSongId(null); };
    audio.play()
      .then(() => { audioRef.current = audio; setPlayingSongId(songId); setIsPlaying(true); })
      .catch(() => toast.error("音频播放失败"));
  }, [playingSongId, isPlaying]);

  const stopAudio = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ""; }
    setPlayingSongId(null); setIsPlaying(false);
  }, []);

  // ===================== 登录页 =====================
  if (sessionLoading) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
    </div>
  );

  if (!session) return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-white flex flex-col items-center justify-center px-6">
      {/* Logo区域 */}
      <div className="text-center mb-10">
        <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-xl mb-5">
          <Music2 className="w-12 h-12 text-white" />
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center">
            <Star className="w-3 h-3 text-white fill-white" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">合众文化</h1>
        <p className="text-gray-500 mt-1 text-sm">歌曲评分系统</p>
        <p className="text-gray-400 text-xs mt-1">以乐之名 · 评见价值</p>
      </div>

      {/* 登录卡片 */}
      <div className="w-full max-w-sm">
        <Card className="bg-white border border-gray-200 shadow-xl rounded-3xl p-7">
          <div className="flex items-center gap-2 mb-5">
            <User className="w-5 h-5 text-blue-500" />
            <h2 className="text-base font-semibold text-gray-800">输入您的姓名</h2>
          </div>
          <input
            type="text"
            value={nicknameInput}
            onChange={(e) => setNicknameInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            placeholder="请输入真实姓名"
            maxLength={20}
            className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-all text-base mb-4"
            autoFocus
          />
          <Button
            onClick={handleLogin}
            disabled={loginLoading || !nicknameInput.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-semibold h-12 rounded-2xl text-base transition-all"
          >
            {loginLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Music className="w-5 h-5 mr-2" />}
            进入评分系统
          </Button>
          <p className="text-xs text-gray-400 text-center mt-4">您的姓名将作为评委标识显示在评分记录中</p>
        </Card>
      </div>
    </div>
  );

  // ===================== 顶部导航栏 =====================
  const NavBar = ({ title, onBack }: { title?: string; onBack?: () => void }) => (
    <div className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="px-4 py-3.5 flex items-center justify-between max-w-2xl mx-auto">
        {onBack ? (
          <button onClick={() => { stopAudio(); onBack(); }} className="flex items-center text-blue-600 font-medium text-sm active:opacity-60">
            <ChevronLeft className="w-5 h-5" />{title || "返回"}
          </button>
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <Music className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 leading-none">合众文化</p>
              <p className="text-xs text-gray-400 leading-none mt-0.5">歌曲评分</p>
            </div>
          </div>
        )}
        {onBack && <h2 className="text-base font-bold text-gray-900 absolute left-1/2 -translate-x-1/2">{title}</h2>}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600 font-medium">{session.nickname}</span>
          <button onClick={() => logoutMutation.mutate()} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors">
            <LogOut className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>
    </div>
  );

  // ===================== 底部导航 =====================
  const BottomNav = () => {
    const navItems = [
      { page: "home" as Page, icon: Music, label: "首页" },
      { page: "songs" as Page, icon: Music2, label: "歌曲" },
      { page: "ranking" as Page, icon: Trophy, label: "排行" },
      { page: "history" as Page, icon: History, label: "历史" },
      ...(session.role === "admin" ? [{ page: "admin" as Page, icon: Settings, label: "管理" }] : []),
    ];
    return (
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 safe-area-pb">
        <div className="flex max-w-2xl mx-auto">
          {navItems.map(({ page, icon: Icon, label }) => (
            <button key={page} onClick={() => {
              if ((page === "songs" || page === "ranking") && !selectedPeriodId) {
                // 需要先获取活跃期次
              }
              setCurrentPage(page);
            }} className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 transition-colors active:opacity-60 ${currentPage === page ? "text-blue-600" : "text-gray-400"}`}>
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  // ===================== 首页 =====================
  const HomePage = () => {
    const { data: activePeriod, isLoading } = trpc.period.active.useQuery();
    useEffect(() => {
      if (activePeriod) setSelectedPeriodId(activePeriod.id);
    }, [activePeriod]);
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <NavBar />
        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-400 px-5 pt-6 pb-10 relative overflow-hidden">
          <div className="absolute right-4 top-4 opacity-10">
            <Music2 className="w-32 h-32 text-white" />
          </div>
          {isLoading ? (
            <div className="h-16 flex items-center"><Loader2 className="w-6 h-6 animate-spin text-white/60" /></div>
          ) : activePeriod ? (
            <div className="text-white relative z-10">
              <p className="text-xs uppercase tracking-widest text-white/70 mb-1">当前评选</p>
              <h2 className="text-2xl font-bold mb-1">{activePeriod.title}</h2>
              <p className="text-sm text-white/70">
                {new Date(activePeriod.startDate).toLocaleDateString("zh-CN")} — {new Date(activePeriod.endDate).toLocaleDateString("zh-CN")}
              </p>
            </div>
          ) : (
            <div className="text-white relative z-10">
              <h2 className="text-2xl font-bold mb-1">合众文化</h2>
              <p className="text-sm text-white/70">暂无进行中的评选</p>
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 h-6 bg-gray-50" style={{ clipPath: "ellipse(55% 100% at 50% 100%)" }}></div>
        </div>

        {/* 功能入口 */}
        <div className="px-4 -mt-2 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Card onClick={() => { if (!activePeriod) { toast.info("暂无进行中的评选"); return; } setCurrentPage("songs"); }} className={`bg-white border border-gray-200 rounded-2xl p-4 cursor-pointer active:scale-[0.97] transition-all ${!activePeriod ? "opacity-60" : ""}`}>
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-3">
                <Music2 className="w-5 h-5 text-blue-600" />
              </div>
              <p className="font-semibold text-gray-900 text-sm">待评分歌曲</p>
              <p className="text-xs text-gray-400 mt-0.5">{activePeriod ? "点击开始评分" : "暂无活跃评选"}</p>
            </Card>
            <Card onClick={() => { if (!activePeriod) { toast.info("暂无进行中的评选"); return; } setCurrentPage("ranking"); }} className={`bg-white border border-gray-200 rounded-2xl p-4 cursor-pointer active:scale-[0.97] transition-all ${!activePeriod ? "opacity-60" : ""}`}>
              <div className="w-10 h-10 rounded-xl bg-yellow-50 flex items-center justify-center mb-3">
                <Trophy className="w-5 h-5 text-yellow-600" />
              </div>
              <p className="font-semibold text-gray-900 text-sm">排行榜</p>
              <p className="text-xs text-gray-400 mt-0.5">查看实时排名</p>
            </Card>
          </div>
          <Card onClick={() => setCurrentPage("history")} className="bg-white border border-gray-200 rounded-2xl p-4 cursor-pointer active:scale-[0.97] transition-all">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0">
                <History className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">历史评选</p>
                <p className="text-xs text-gray-400 mt-0.5">查看所有往期评选记录</p>
              </div>
              <ChevronLeft className="w-4 h-4 text-gray-300 ml-auto rotate-180" />
            </div>
          </Card>
          {session.role === "admin" && (
            <Card onClick={() => setCurrentPage("admin")} className="bg-white border border-gray-200 rounded-2xl p-4 cursor-pointer active:scale-[0.97] transition-all">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Settings className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">管理后台</p>
                  <p className="text-xs text-gray-400 mt-0.5">上传歌曲、管理评选</p>
                </div>
                <ChevronLeft className="w-4 h-4 text-gray-300 ml-auto rotate-180" />
              </div>
            </Card>
          )}
        </div>
      </div>
    );
  };

  // ===================== 歌曲列表页 =====================
  const SongsPage = () => {
    const { data: songs, isLoading } = trpc.song.listByPeriod.useQuery(
      { periodId: selectedPeriodId!, userId: session.userId },
      { enabled: !!selectedPeriodId }
    );
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <NavBar title="歌曲列表" onBack={() => setCurrentPage("home")} />
        <div className="px-4 py-4 max-w-2xl mx-auto">
          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
          ) : !songs?.length ? (
            <div className="text-center py-20">
              <Music className="w-12 h-12 mx-auto mb-3 text-gray-200" />
              <p className="text-gray-400 text-sm">本期暂无歌曲</p>
            </div>
          ) : (
            <div className="space-y-3">
              {songs.map((song) => (
                <Card key={song.id} onClick={() => { setSelectedSongId(song.id); setCurrentPage("song-detail"); }} className="bg-white border border-gray-200 rounded-2xl cursor-pointer active:scale-[0.98] transition-all overflow-hidden">
                  <div className="p-4 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {song.coverUrl ? <img src={song.coverUrl} alt="" className="w-full h-full object-cover" /> : <Music className="w-6 h-6 text-blue-300" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate">{song.title}</p>
                      <p className="text-xs text-gray-400 truncate mt-0.5">{song.artistName} · {song.recommenderName} 推荐{song.style ? ` · ${song.style}` : ""}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {song.hasScored
                        ? <span className="text-xs px-2.5 py-1 rounded-full bg-green-100 text-green-700 font-medium flex items-center gap-1"><Check className="w-3 h-3" />已评</span>
                        : <span className="text-xs px-2.5 py-1 rounded-full bg-orange-100 text-orange-600 font-medium">待评</span>}
                      {song.audioUrl && (
                        <button onClick={(e) => { e.stopPropagation(); playAudio(song.id, song.audioUrl!); }} className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center active:bg-blue-100 transition-colors">
                          {playingSongId === song.id && isPlaying ? <Pause className="w-4 h-4 text-blue-600" /> : <Play className="w-4 h-4 text-blue-600" />}
                        </button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ===================== 歌曲详情页 =====================
  const SongDetailPage = () => {
    const { data: song, isLoading, refetch } = trpc.song.detail.useQuery(
      { id: selectedSongId!, userId: session.userId },
      { enabled: !!selectedSongId }
    );
    const [scoreValue, setScoreValue] = useState("");
    const [comment, setComment] = useState("");
    const submitMutation = trpc.score.submit.useMutation({
      onSuccess: () => { toast.success("评分提交成功！"); refetch(); setScoreValue(""); setComment(""); },
      onError: (err) => toast.error(err.message),
    });

    if (isLoading) return (
      <div className="min-h-screen bg-gray-50">
        <NavBar title="歌曲详情" onBack={() => setCurrentPage("songs")} />
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
      </div>
    );
    if (!song) return null;

    return (
      <div className="min-h-screen bg-gray-50 pb-8">
        <NavBar title="歌曲详情" onBack={() => setCurrentPage("songs")} />
        <div className="px-4 py-4 max-w-2xl mx-auto space-y-4">
          {/* 歌曲信息卡 */}
          <Card className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="flex gap-4">
              <div className="w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {song.coverUrl ? <img src={song.coverUrl} alt="" className="w-full h-full object-cover" /> : <Music className="w-10 h-10 text-blue-200" />}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-gray-900 truncate">{song.title}</h2>
                <p className="text-blue-600 text-sm font-medium mt-0.5">{song.artistName}</p>
                <p className="text-xs text-gray-400 mt-1">推荐人：{song.recommenderName}{song.style ? ` · ${song.style}` : ""}</p>
              </div>
            </div>
            {song.audioUrl && (
              <button onClick={() => playAudio(song.id, song.audioUrl!)} className="mt-4 w-full flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 active:bg-blue-200 rounded-xl py-3 transition-colors">
                {playingSongId === song.id && isPlaying ? <><Pause className="w-5 h-5 text-blue-600" /><span className="text-blue-600 font-medium text-sm">暂停</span></> : <><Play className="w-5 h-5 text-blue-600" /><span className="text-blue-600 font-medium text-sm">试听歌曲</span></>}
              </button>
            )}
          </Card>

          {/* 统计数据 */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "平均分", value: song.averageScore > 0 ? song.averageScore.toFixed(1) : "—", color: "text-blue-600" },
              { label: "评分人数", value: String(song.scoreCount), color: "text-gray-700" },
              { label: "总分", value: song.totalScore > 0 ? song.totalScore.toFixed(0) : "—", color: "text-gray-700" },
            ].map(({ label, value, color }) => (
              <Card key={label} className="bg-white border border-gray-200 rounded-2xl p-3 text-center">
                <p className={`text-xl font-bold ${color}`}>{value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{label}</p>
              </Card>
            ))}
          </div>

          {/* 评分区 */}
          {song.myScore ? (
            <Card className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center">
              <Check className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="font-bold text-green-700">您已评分</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{song.myScore.scoreValue === "below80" ? "80分以下" : `${song.myScore.scoreValue} 分`}</p>
              {song.myScore.comment && <p className="text-sm text-green-600 mt-2 italic">"{song.myScore.comment}"</p>}
            </Card>
          ) : (
            <Card className="bg-white border border-gray-200 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Star className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-gray-900">我的评分</h3>
              </div>

              {/* 80分以下选项 */}
              <button onClick={() => setScoreValue("below80")} className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 mb-3 transition-all active:scale-[0.98] ${scoreValue === "below80" ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-gray-50"}`}>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${scoreValue === "below80" ? "border-blue-500 bg-blue-500" : "border-gray-300"}`}>
                  {scoreValue === "below80" && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <span className={`font-medium text-sm ${scoreValue === "below80" ? "text-blue-700" : "text-gray-700"}`}>80分以下</span>
              </button>

              {/* 81-100分格子 */}
              <p className="text-xs font-semibold text-gray-500 mb-2 px-1">81 — 100 分</p>
              <div className="grid grid-cols-5 gap-2 mb-4">
                {Array.from({ length: 20 }, (_, i) => 81 + i).map((num) => (
                  <button key={num} onClick={() => setScoreValue(String(num))} className={`py-3 rounded-xl font-bold text-sm transition-all active:scale-[0.95] ${scoreValue === String(num) ? "bg-blue-600 text-white shadow-md" : "bg-gray-100 text-gray-700 hover:bg-blue-50"}`}>{num}</button>
                ))}
              </div>

              {/* 评论框 */}
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="添加评论（可选）" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 resize-none text-sm mb-4" rows={2} />

              {scoreValue && (
                <p className="text-xs text-blue-600 mb-3 font-medium text-center">
                  已选择：{scoreValue === "below80" ? "80分以下" : `${scoreValue} 分`}
                </p>
              )}

              <Button
                onClick={() => {
                  if (!scoreValue) { toast.warning("请先选择评分"); return; }
                  submitMutation.mutate({ songId: song.id, periodId: song.periodId, scoreValue, comment, userId: session.userId });
                }}
                disabled={!scoreValue || submitMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold h-12 rounded-xl text-base"
              >
                {submitMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Star className="w-5 h-5 mr-2" />}
                提交评分
              </Button>
            </Card>
          )}
        </div>
      </div>
    );
  };

  // ===================== 排行榜页 =====================
  const RankingPage = () => {
    const { data: ranking, isLoading } = trpc.ranking.byPeriod.useQuery(
      { periodId: selectedPeriodId! },
      { enabled: !!selectedPeriodId }
    );
    const medals = ["🥇", "🥈", "🥉"];
    const topBg = ["bg-gradient-to-b from-yellow-50 to-white border-yellow-200", "bg-gradient-to-b from-gray-50 to-white border-gray-200", "bg-gradient-to-b from-orange-50 to-white border-orange-200"];

    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <NavBar title="排行榜" onBack={() => setCurrentPage("home")} />
        <div className="px-4 py-4 max-w-2xl mx-auto">
          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
          ) : !ranking?.length ? (
            <div className="text-center py-20">
              <Trophy className="w-12 h-12 mx-auto mb-3 text-gray-200" />
              <p className="text-gray-400 text-sm">暂无评分数据</p>
            </div>
          ) : (
            <>
              {/* 前三名 */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {ranking.slice(0, 3).map((song, idx) => (
                  <Card key={song.id} className={`border rounded-2xl p-3 text-center ${topBg[idx] || "bg-white border-gray-200"} ${idx === 0 ? "scale-105 shadow-md" : ""}`}>
                    <div className="text-2xl mb-1">{medals[idx]}</div>
                    <p className="font-bold text-gray-900 text-xs truncate">{song.title}</p>
                    <p className="text-gray-500 text-xs truncate mt-0.5">{song.artistName}</p>
                    <p className="text-blue-600 font-bold text-lg mt-1">{song.averageScore.toFixed(1)}</p>
                    <p className="text-gray-400 text-xs">{song.scoreCount}人</p>
                  </Card>
                ))}
              </div>

              {/* 完整列表 */}
              <Card className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                {ranking.map((song, idx) => (
                  <div key={song.id} className={`flex items-center gap-3 px-4 py-3.5 ${idx < ranking.length - 1 ? "border-b border-gray-100" : ""}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${idx === 0 ? "bg-yellow-400" : idx === 1 ? "bg-gray-400" : idx === 2 ? "bg-orange-400" : "bg-blue-400"}`}>{song.rank}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate">{song.title}</p>
                      <p className="text-xs text-gray-400 truncate">{song.artistName} · {song.recommenderName}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-blue-600 text-sm">{song.averageScore.toFixed(1)}</p>
                      <p className="text-xs text-gray-400">{song.scoreCount}人</p>
                    </div>
                  </div>
                ))}
              </Card>
            </>
          )}
        </div>
      </div>
    );
  };

  // ===================== 历史评选页 =====================
  const HistoryPage = () => {
    const { data: periods, isLoading } = trpc.period.list.useQuery();
    const { data: historyRanking, isLoading: rankLoading } = trpc.ranking.byPeriod.useQuery(
      { periodId: selectedHistoryPeriodId! },
      { enabled: !!selectedHistoryPeriodId }
    );
    const selectedPeriod = periods?.find((p) => p.id === selectedHistoryPeriodId);

    if (selectedHistoryPeriodId && selectedPeriod) return (
      <div className="min-h-screen bg-gray-50 pb-8">
        <NavBar title={selectedPeriod.title} onBack={() => setSelectedHistoryPeriodId(null)} />
        <div className="px-4 py-4 max-w-2xl mx-auto space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {[["开始", new Date(selectedPeriod.startDate).toLocaleDateString("zh-CN")], ["结束", new Date(selectedPeriod.endDate).toLocaleDateString("zh-CN")], ["状态", selectedPeriod.isActive ? "进行中" : "已完成"]].map(([l, v]) => (
              <Card key={l} className="bg-white border border-gray-200 rounded-2xl p-3 text-center">
                <p className="text-xs text-gray-400">{l}</p>
                <p className="font-bold text-blue-600 text-xs mt-0.5">{v}</p>
              </Card>
            ))}
          </div>
          {rankLoading ? <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
          : !historyRanking?.length ? <div className="text-center py-12 text-gray-400 text-sm">暂无评分数据</div>
          : <Card className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100"><p className="font-bold text-gray-900 text-sm">当期排行榜</p></div>
            {historyRanking.map((song, idx) => (
              <div key={song.id} className={`flex items-center gap-3 px-4 py-3.5 ${idx < historyRanking.length - 1 ? "border-b border-gray-100" : ""}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${idx === 0 ? "bg-yellow-400" : idx === 1 ? "bg-gray-400" : idx === 2 ? "bg-orange-400" : "bg-blue-400"}`}>{song.rank}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{song.title}</p>
                  <p className="text-xs text-gray-400 truncate">{song.artistName} · {song.recommenderName}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-blue-600 text-sm">{song.averageScore.toFixed(1)}</p>
                  <p className="text-xs text-gray-400">{song.scoreCount}人</p>
                </div>
              </div>
            ))}
          </Card>}
        </div>
      </div>
    );

    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <NavBar title="历史评选" onBack={() => setCurrentPage("home")} />
        <div className="px-4 py-4 max-w-2xl mx-auto">
          {isLoading ? <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
          : !periods?.length ? (
            <div className="text-center py-20">
              <History className="w-12 h-12 mx-auto mb-3 text-gray-200" />
              <p className="text-gray-400 text-sm">暂无历史评选记录</p>
            </div>
          ) : (
            <div className="space-y-3">
              {periods.map((period) => (
                <Card key={period.id} onClick={() => setSelectedHistoryPeriodId(period.id)} className="bg-white border border-gray-200 rounded-2xl p-4 cursor-pointer active:scale-[0.98] transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-bold text-gray-900 text-sm">{period.title}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${period.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{period.isActive ? "进行中" : "已完成"}</span>
                      </div>
                      <p className="text-xs text-gray-400">{new Date(period.startDate).toLocaleDateString("zh-CN")} — {new Date(period.endDate).toLocaleDateString("zh-CN")}</p>
                    </div>
                    <ChevronLeft className="w-4 h-4 text-gray-300 rotate-180 flex-shrink-0" />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ===================== 管理后台 =====================
  const AdminPage = () => {
    const { data: periods, refetch: refetchPeriods } = trpc.period.list.useQuery();
    const [newPeriod, setNewPeriod] = useState({ title: "", month: "", startDate: "", endDate: "", isActive: false });
    const createPeriodMutation = trpc.period.create.useMutation({
      onSuccess: () => { toast.success("评选创建成功！"); refetchPeriods(); setNewPeriod({ title: "", month: "", startDate: "", endDate: "", isActive: false }); },
      onError: (err) => toast.error(err.message),
    });
    const [uploadPeriodId, setUploadPeriodId] = useState<number | null>(null);
    const [songForm, setSongForm] = useState({ title: "", artistName: "", recommenderName: "", style: "", description: "" });
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const audioInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);
    const uploadSongMutation = trpc.song.upload.useMutation({
      onSuccess: () => { toast.success("歌曲上传成功！"); setSongForm({ title: "", artistName: "", recommenderName: "", style: "", description: "" }); setAudioFile(null); setCoverFile(null); setUploading(false); },
      onError: (err) => { toast.error(err.message); setUploading(false); },
    });
    const handleUploadSong = async () => {
      if (!uploadPeriodId) { toast.warning("请选择评选期次"); return; }
      if (!songForm.title || !songForm.artistName || !songForm.recommenderName) { toast.warning("请填写必填信息"); return; }
      if (!audioFile) { toast.warning("请上传音频文件"); return; }
      setUploading(true);
      const toBase64 = async (f: File) => { const buf = await f.arrayBuffer(); const bytes = new Uint8Array(buf); let binary = ""; bytes.forEach((b) => { binary += String.fromCharCode(b); }); return btoa(binary); };
      const audioBase64 = await toBase64(audioFile);
      const coverBase64 = coverFile ? await toBase64(coverFile) : undefined;
      uploadSongMutation.mutate({ periodId: uploadPeriodId, ...songForm, audioBase64, audioMimeType: audioFile.type, audioFileName: audioFile.name, coverBase64, coverMimeType: coverFile?.type, coverFileName: coverFile?.name });
    };
    const [exportPeriodId, setExportPeriodId] = useState<number | null>(null);
    const { refetch: refetchExport } = trpc.admin.exportScores.useQuery({ periodId: exportPeriodId! }, { enabled: false });
    const handleExport = async () => {
      if (!exportPeriodId) { toast.warning("请选择评选期次"); return; }
      const result = await refetchExport();
      if (result.data) {
        const blob = new Blob(["\uFEFF" + result.data.csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = `评分数据_${exportPeriodId}.csv`; a.click(); URL.revokeObjectURL(url);
        toast.success(`导出成功，共 ${result.data.count} 条记录`);
      }
    };
    const setActiveMutation = trpc.period.setActive.useMutation({ onSuccess: () => { toast.success("已设置为当前评选"); refetchPeriods(); }, onError: (err) => toast.error(err.message) });

    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <NavBar title="管理后台" onBack={() => setCurrentPage("home")} />
        <div className="px-4 py-4 max-w-2xl mx-auto">
          <Tabs defaultValue="songs" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-gray-100 rounded-2xl p-1 mb-4 h-auto">
              {[["songs", "上传歌曲"], ["period", "创建评选"], ["export", "导出数据"], ["periods", "期次管理"]].map(([v, l]) => (
                <TabsTrigger key={v} value={v} className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm text-xs py-2">{l}</TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="songs">
              <Card className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-gray-900">上传歌曲</h3>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">评选期次 <span className="text-red-500">*</span></label>
                  <select value={uploadPeriodId || ""} onChange={(e) => setUploadPeriodId(Number(e.target.value))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 text-sm focus:outline-none focus:border-blue-400">
                    <option value="">请选择期次</option>
                    {periods?.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                </div>
                {[["title", "歌曲名称"], ["artistName", "歌手/DJ"], ["recommenderName", "推荐人"], ["style", "风格（可选）"]].map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">{label}{!label.includes("可选") && <span className="text-red-500"> *</span>}</label>
                    <input type="text" value={songForm[key as keyof typeof songForm]} onChange={(e) => setSongForm((f) => ({ ...f, [key]: e.target.value }))} placeholder={`输入${label.replace("（可选）", "")}`} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 text-sm" />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">音频文件 <span className="text-red-500">*</span></label>
                  <div className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${audioFile ? "border-blue-400 bg-blue-50" : "border-gray-200 bg-gray-50"}`}
                    onClick={() => audioInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setAudioFile(f); }}>
                    <input ref={audioInputRef} type="file" accept="audio/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setAudioFile(f); }} />
                    <Music className="w-7 h-7 text-gray-300 mx-auto mb-2" />
                    {audioFile ? <p className="text-sm text-blue-600 font-medium">{audioFile.name}</p> : <><p className="text-sm text-gray-500">点击或拖拽上传音频</p><p className="text-xs text-gray-400 mt-1">MP3、WAV、M4A 等格式</p></>}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">封面图片（可选）</label>
                  <div className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${coverFile ? "border-blue-400 bg-blue-50" : "border-gray-200 bg-gray-50"}`}
                    onClick={() => coverInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setCoverFile(f); }}>
                    <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setCoverFile(f); }} />
                    {coverFile ? <p className="text-sm text-blue-600 font-medium">{coverFile.name}</p> : <p className="text-sm text-gray-400">点击或拖拽上传封面</p>}
                  </div>
                </div>
                <Button onClick={handleUploadSong} disabled={uploading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl">
                  {uploading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />上传中...</> : <><Upload className="w-4 h-4 mr-2" />上传歌曲</>}
                </Button>
              </Card>
            </TabsContent>

            <TabsContent value="period">
              <Card className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-gray-900">创建新评选</h3>
                {[["title", "评选名称", "例如：2026年6月评选", "text"], ["month", "月份（YYYY-MM）", "例如：2026-06", "text"], ["startDate", "开始时间", "", "datetime-local"], ["endDate", "结束时间", "", "datetime-local"]].map(([key, label, placeholder, type]) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">{label} <span className="text-red-500">*</span></label>
                    <input type={type} value={newPeriod[key as keyof typeof newPeriod] as string} onChange={(e) => setNewPeriod((p) => ({ ...p, [key]: e.target.value }))} placeholder={placeholder} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 text-sm" />
                  </div>
                ))}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={newPeriod.isActive} onChange={(e) => setNewPeriod((p) => ({ ...p, isActive: e.target.checked }))} className="w-4 h-4 accent-blue-600" />
                  <span className="text-sm text-gray-700">设为当前激活评选</span>
                </label>
                <Button onClick={() => createPeriodMutation.mutate(newPeriod)} disabled={createPeriodMutation.isPending} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl">
                  {createPeriodMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}创建评选
                </Button>
              </Card>
            </TabsContent>

            <TabsContent value="export">
              <Card className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-gray-900">导出评分数据</h3>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">选择评选期次</label>
                  <select value={exportPeriodId || ""} onChange={(e) => setExportPeriodId(Number(e.target.value))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 text-sm focus:outline-none focus:border-blue-400">
                    <option value="">请选择期次</option>
                    {periods?.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                </div>
                <p className="text-xs text-gray-400">导出包含：歌曲名、歌手/DJ、推荐人、评委姓名、评分、评论、时间</p>
                <Button onClick={handleExport} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl">
                  <Download className="w-4 h-4 mr-2" />导出 CSV
                </Button>
              </Card>
            </TabsContent>

            <TabsContent value="periods">
              <Card className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100"><p className="font-bold text-gray-900 text-sm">所有评选期次</p></div>
                {!periods?.length ? <div className="text-center py-10 text-gray-400 text-sm">暂无评选期次</div>
                : <div className="divide-y divide-gray-100">
                  {periods.map((period) => (
                    <div key={period.id} className="px-4 py-3.5 flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm">{period.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{new Date(period.startDate).toLocaleDateString("zh-CN")} — {new Date(period.endDate).toLocaleDateString("zh-CN")}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${period.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{period.isActive ? "进行中" : "已完成"}</span>
                        {!period.isActive && <Button size="sm" variant="outline" className="text-xs h-7 px-2 border-blue-200 text-blue-600" onClick={() => setActiveMutation.mutate({ id: period.id })}>激活</Button>}
                      </div>
                    </div>
                  ))}
                </div>}
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  };

  // ===================== 路由 =====================
  // 这些页面有自己的返回按鈕，不显示底部导航
  if (currentPage === "song-detail") return <SongDetailPage />;

  // 其他页面显示底部导航
  return (
    <div className="relative">
      {currentPage === "songs" && <SongsPage />}
      {currentPage === "ranking" && <RankingPage />}
      {currentPage === "history" && <HistoryPage />}
      {currentPage === "admin" && <AdminPage />}
      {currentPage === "home" && <HomePage />}
      <BottomNav />
    </div>
  );
}
