import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Music, BarChart3, Settings, LogOut, Play, Pause, Star, Trophy,
  Download, Upload, ChevronLeft, History, Plus, Check, Loader2
} from "lucide-react";
import { useState, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc";

type Page = "home" | "songs" | "song-detail" | "ranking" | "history" | "admin";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [selectedSongId, setSelectedSongId] = useState<number | null>(null);
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null);
  const [selectedHistoryPeriodId, setSelectedHistoryPeriodId] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingSongId, setPlayingSongId] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const playAudio = useCallback((songId: number, audioUrl: string) => {
    if (playingSongId === songId && isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      return;
    }
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ""; }
    const audio = new Audio(audioUrl);
    audio.onended = () => { setIsPlaying(false); setPlayingSongId(null); };
    audio.onerror = () => { toast.error("音频播放失败"); setIsPlaying(false); setPlayingSongId(null); };
    audio.play().then(() => { audioRef.current = audio; setPlayingSongId(songId); setIsPlaying(true); }).catch(() => toast.error("音频播放失败"));
  }, [playingSongId, isPlaying]);

  const stopAudio = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ""; }
    setPlayingSongId(null); setIsPlaying(false);
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
    </div>
  );

  if (!isAuthenticated) return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white border border-gray-200 shadow-2xl p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 mb-4 shadow-lg">
            <Music className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">合众文化</h1>
          <p className="text-gray-500 text-sm">歌曲评分系统</p>
          <p className="text-gray-400 text-xs mt-1">以乐之名 · 评见价值</p>
        </div>
        <Button onClick={() => window.location.href = getLoginUrl()} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium h-12 rounded-xl">
          <Music className="w-4 h-4 mr-2" /> 登录开始评分
        </Button>
        <p className="text-xs text-gray-400 text-center mt-4">使用 Manus 账号安全登录</p>
      </Card>
    </div>
  );

  const NavBar = ({ title, onBack }: { title: string; onBack?: () => void }) => (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack ? (
            <Button onClick={() => { stopAudio(); onBack(); }} variant="ghost" className="text-blue-600 hover:text-blue-700 -ml-2">
              <ChevronLeft className="w-5 h-5 mr-1" /> 返回
            </Button>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow">
                <Music className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-none">合众文化</h1>
                <p className="text-xs text-gray-500 leading-none mt-0.5">{user?.name || "评委"}</p>
              </div>
            </div>
          )}
        </div>
        {onBack && <h2 className="text-lg font-bold text-gray-900 absolute left-1/2 -translate-x-1/2">{title}</h2>}
        <Button onClick={() => { stopAudio(); logout(); }} variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700">
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );

  const HomePage = () => {
    const { data: activePeriod, isLoading } = trpc.period.active.useQuery();
    return (
      <div className="min-h-screen bg-white">
        <NavBar title="首页" />
        <div className="relative h-52 bg-gradient-to-r from-blue-600 to-blue-400 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white px-4">
              {isLoading ? <Loader2 className="w-8 h-8 animate-spin mx-auto" /> : activePeriod ? (
                <>
                  <div className="text-xs uppercase tracking-widest opacity-80 mb-2">当前评选</div>
                  <h2 className="text-3xl font-bold mb-1">{activePeriod.title}</h2>
                  <p className="text-sm opacity-80">{new Date(activePeriod.startDate).toLocaleDateString("zh-CN")} — {new Date(activePeriod.endDate).toLocaleDateString("zh-CN")}</p>
                </>
              ) : (
                <><h2 className="text-3xl font-bold mb-2">合众文化</h2><p className="text-sm opacity-80">暂无进行中的评选</p></>
              )}
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-8 bg-white" style={{ clipPath: "ellipse(55% 100% at 50% 100%)" }}></div>
        </div>
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: Music, label: "待评分歌曲", desc: activePeriod ? "点击开始评分" : "暂无活跃评选", page: "songs" as Page, disabled: !activePeriod },
              { icon: Trophy, label: "排行榜", desc: "查看实时排名", page: "ranking" as Page, disabled: !activePeriod },
              { icon: History, label: "历史评选", desc: "查看往期记录", page: "history" as Page, disabled: false },
            ].map(({ icon: Icon, label, desc, page, disabled }) => (
              <Card key={page} onClick={() => {
                if (disabled) { toast.info("暂无进行中的评选"); return; }
                if (activePeriod && (page === "songs" || page === "ranking")) setSelectedPeriodId(activePeriod.id);
                setCurrentPage(page);
              }} className={`bg-white border border-gray-200 hover:border-blue-300 hover:shadow-lg cursor-pointer transition-all duration-200 hover:-translate-y-0.5 ${disabled ? "opacity-60" : ""}`}>
                <div className="p-6">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="text-base font-semibold text-gray-900 mb-1">{label}</h3>
                  <p className="text-sm text-gray-500">{desc}</p>
                </div>
              </Card>
            ))}
            {user?.role === "admin" && (
              <Card onClick={() => setCurrentPage("admin")} className="bg-white border border-gray-200 hover:border-gray-400 hover:shadow-lg cursor-pointer transition-all duration-200 hover:-translate-y-0.5">
                <div className="p-6">
                  <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center mb-4">
                    <Settings className="w-5 h-5 text-gray-600" />
                  </div>
                  <h3 className="text-base font-semibold text-gray-900 mb-1">管理后台</h3>
                  <p className="text-sm text-gray-500">上传歌曲、管理评选</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  };

  const SongsPage = () => {
    const { data: songs, isLoading } = trpc.song.listByPeriod.useQuery({ periodId: selectedPeriodId! }, { enabled: !!selectedPeriodId });
    return (
      <div className="min-h-screen bg-white">
        <NavBar title="歌曲列表" onBack={() => setCurrentPage("home")} />
        <div className="max-w-4xl mx-auto px-4 py-6">
          {isLoading ? <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
          : !songs?.length ? <div className="text-center py-20 text-gray-500"><Music className="w-12 h-12 mx-auto mb-4 text-gray-300" /><p>本期暂无歌曲</p></div>
          : <div className="space-y-3">{songs.map((song) => (
            <Card key={song.id} className="bg-white border border-gray-200 hover:border-blue-300 hover:shadow-md cursor-pointer transition-all" onClick={() => { setSelectedSongId(song.id); setCurrentPage("song-detail"); }}>
              <div className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {song.coverUrl ? <img src={song.coverUrl} alt="" className="w-full h-full object-cover" /> : <Music className="w-6 h-6 text-blue-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{song.title}</h3>
                  <p className="text-sm text-gray-500 truncate">{song.artistName} · {song.recommenderName} 推荐{song.style ? ` · ${song.style}` : ""}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {song.hasScored ? <span className="text-xs px-2.5 py-1 rounded-full bg-green-100 text-green-700 font-medium flex items-center gap-1"><Check className="w-3 h-3" />已评分</span>
                  : <span className="text-xs px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700 font-medium">待评分</span>}
                  {song.audioUrl && <Button size="sm" variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50 h-8 w-8 p-0" onClick={(e) => { e.stopPropagation(); playAudio(song.id, song.audioUrl!); }}>
                    {playingSongId === song.id && isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </Button>}
                </div>
              </div>
            </Card>
          ))}</div>}
        </div>
      </div>
    );
  };

  const SongDetailPage = () => {
    const { data: song, isLoading, refetch } = trpc.song.detail.useQuery({ id: selectedSongId! }, { enabled: !!selectedSongId });
    const [scoreValue, setScoreValue] = useState<string>("");
    const [comment, setComment] = useState("");
    const submitMutation = trpc.score.submit.useMutation({
      onSuccess: () => { toast.success("评分提交成功！"); refetch(); setScoreValue(""); setComment(""); },
      onError: (err) => toast.error(err.message),
    });
    if (isLoading) return <div className="min-h-screen bg-white"><NavBar title="歌曲详情" onBack={() => setCurrentPage("songs")} /><div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div></div>;
    if (!song) return null;
    return (
      <div className="min-h-screen bg-white">
        <NavBar title="歌曲详情" onBack={() => setCurrentPage("songs")} />
        <div className="max-w-3xl mx-auto px-4 py-6">
          <Card className="bg-white border border-gray-200 overflow-hidden shadow-md p-6 md:p-8">
            <div className="flex gap-5 mb-6">
              <div className="w-24 h-24 rounded-2xl bg-blue-50 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {song.coverUrl ? <img src={song.coverUrl} alt="" className="w-full h-full object-cover" /> : <Music className="w-12 h-12 text-blue-300" />}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">{song.title}</h2>
                <p className="text-blue-600 font-medium mb-2">{song.artistName}</p>
                <p className="text-sm text-gray-500">推荐人：{song.recommenderName}{song.style ? ` · ${song.style}` : ""}</p>
              </div>
            </div>
            {song.audioUrl && (
              <div className="mb-5 p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-center justify-between">
                <span className="text-sm text-gray-700 font-medium">试听歌曲</span>
                <Button onClick={() => playAudio(song.id, song.audioUrl!)} className="bg-blue-600 hover:bg-blue-700 text-white h-9 px-4 rounded-lg">
                  {playingSongId === song.id && isPlaying ? <><Pause className="w-4 h-4 mr-2" />暂停</> : <><Play className="w-4 h-4 mr-2" />播放</>}
                </Button>
              </div>
            )}
            <div className="grid grid-cols-3 gap-3 mb-6 p-4 bg-gray-50 rounded-xl">
              <div className="text-center"><p className="text-2xl font-bold text-blue-600">{song.averageScore > 0 ? song.averageScore.toFixed(1) : "—"}</p><p className="text-xs text-gray-500 mt-1">平均分</p></div>
              <div className="text-center border-x border-gray-200"><p className="text-2xl font-bold text-gray-700">{song.scoreCount}</p><p className="text-xs text-gray-500 mt-1">评分人数</p></div>
              <div className="text-center"><p className="text-2xl font-bold text-gray-700">{song.totalScore > 0 ? song.totalScore.toFixed(0) : "—"}</p><p className="text-xs text-gray-500 mt-1">总分</p></div>
            </div>
            {song.myScore ? (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                <Check className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <p className="text-green-700 font-semibold">您已评分：{song.myScore.scoreValue === "below80" ? "80分以下" : `${song.myScore.scoreValue}分`}</p>
                {song.myScore.comment && <p className="text-sm text-green-600 mt-1">"{song.myScore.comment}"</p>}
              </div>
            ) : (
              <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
                <h3 className="font-bold text-gray-900 mb-5 flex items-center gap-2"><Star className="w-5 h-5 text-blue-600" />我的评分</h3>
                <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all mb-3 ${scoreValue === "below80" ? "border-blue-500 bg-blue-100" : "border-gray-200 bg-white hover:border-blue-200"}`} onClick={() => setScoreValue("below80")}>
                  <input type="radio" checked={scoreValue === "below80"} onChange={() => setScoreValue("below80")} className="accent-blue-600" />
                  <span className="font-medium text-gray-900">80分以下</span>
                </label>
                <p className="text-sm text-gray-600 font-medium mb-3">81 - 100 分</p>
                <div className="grid grid-cols-5 gap-2 mb-5">
                  {Array.from({ length: 20 }, (_, i) => 81 + i).map((num) => (
                    <button key={num} onClick={() => setScoreValue(String(num))} className={`py-2.5 rounded-lg font-bold text-sm transition-all ${scoreValue === String(num) ? "bg-blue-600 text-white shadow-md scale-105" : "bg-white border-2 border-gray-200 text-gray-700 hover:border-blue-300"}`}>{num}</button>
                  ))}
                </div>
                <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="评论（可选）..." className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 resize-none mb-4" rows={2} />
                {scoreValue && <p className="text-sm text-blue-600 mb-3 font-medium">✓ 已选择：{scoreValue === "below80" ? "80分以下" : `${scoreValue}分`}</p>}
                <Button onClick={() => { if (!scoreValue) { toast.warning("请先选择评分"); return; } submitMutation.mutate({ songId: song.id, periodId: song.periodId, scoreValue, comment }); }} disabled={!scoreValue || submitMutation.isPending} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl">
                  {submitMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Star className="w-4 h-4 mr-2" />}提交评分
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  };

  const RankingPage = () => {
    const { data: ranking, isLoading } = trpc.ranking.byPeriod.useQuery({ periodId: selectedPeriodId! }, { enabled: !!selectedPeriodId });
    const medals = ["🥇", "🥈", "🥉"];
    const medalBg = ["from-yellow-50 border-yellow-300", "from-gray-50 border-gray-300", "from-orange-50 border-orange-300"];
    const rankBg = ["bg-yellow-400", "bg-gray-400", "bg-orange-400"];
    return (
      <div className="min-h-screen bg-white">
        <NavBar title="排行榜" onBack={() => setCurrentPage("home")} />
        <div className="max-w-4xl mx-auto px-4 py-6">
          {isLoading ? <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
          : !ranking?.length ? <div className="text-center py-20 text-gray-500"><Trophy className="w-12 h-12 mx-auto mb-4 text-gray-300" /><p>暂无评分数据</p></div>
          : <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {ranking.slice(0, 3).map((song, idx) => (
                <div key={song.id} className={`rounded-2xl border-2 bg-gradient-to-b p-5 text-center ${medalBg[idx] || "from-blue-50 border-blue-200"} ${idx === 0 ? "md:scale-105 shadow-lg" : ""}`}>
                  <div className="text-3xl mb-2">{medals[idx]}</div>
                  <h3 className="font-bold text-gray-900 mb-1 truncate">{song.title}</h3>
                  <p className="text-sm text-gray-500 mb-2 truncate">{song.artistName}</p>
                  <p className="text-xs text-gray-400 mb-3">推荐人：{song.recommenderName}</p>
                  <p className="text-3xl font-bold text-blue-600">{song.averageScore.toFixed(1)}</p>
                  <p className="text-xs text-gray-500 mt-1">{song.scoreCount} 人评分</p>
                </div>
              ))}
            </div>
            <Card className="bg-white border border-gray-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead><tr className="border-b border-gray-100 bg-gray-50">{["排名","歌曲","歌手/DJ","推荐人","平均分","总分","评分人数"].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600">{h}</th>)}</tr></thead>
                  <tbody>{ranking.map((song) => (
                    <tr key={song.id} className="border-b border-gray-100 hover:bg-blue-50 transition-colors">
                      <td className="px-4 py-3"><div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${rankBg[song.rank - 1] || "bg-blue-400"}`}>{song.rank}</div></td>
                      <td className="px-4 py-3 font-semibold text-gray-900">{song.title}</td>
                      <td className="px-4 py-3 text-gray-600 text-sm">{song.artistName}</td>
                      <td className="px-4 py-3 text-gray-600 text-sm">{song.recommenderName}</td>
                      <td className="px-4 py-3 font-bold text-blue-600">{song.averageScore.toFixed(1)}</td>
                      <td className="px-4 py-3 text-gray-700 text-sm">{song.totalScore.toFixed(0)}</td>
                      <td className="px-4 py-3 text-gray-700 text-sm">{song.scoreCount}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </Card>
          </>}
        </div>
      </div>
    );
  };

  const HistoryPage = () => {
    const { data: periods, isLoading } = trpc.period.list.useQuery();
    const { data: historyRanking, isLoading: rankLoading } = trpc.ranking.byPeriod.useQuery({ periodId: selectedHistoryPeriodId! }, { enabled: !!selectedHistoryPeriodId });
    const selectedPeriod = periods?.find((p) => p.id === selectedHistoryPeriodId);
    const rankBg = ["bg-yellow-400", "bg-gray-400", "bg-orange-400"];
    if (selectedHistoryPeriodId && selectedPeriod) return (
      <div className="min-h-screen bg-white">
        <NavBar title={selectedPeriod.title} onBack={() => setSelectedHistoryPeriodId(null)} />
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[["开始时间", new Date(selectedPeriod.startDate).toLocaleDateString("zh-CN")],["结束时间", new Date(selectedPeriod.endDate).toLocaleDateString("zh-CN")],["状态", selectedPeriod.isActive ? "进行中" : "已完成"]].map(([l, v]) => (
              <div key={l} className="bg-blue-50 rounded-xl p-4 text-center"><p className="text-xs text-gray-500 mb-1">{l}</p><p className="font-bold text-blue-600 text-sm">{v}</p></div>
            ))}
          </div>
          {rankLoading ? <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
          : !historyRanking?.length ? <div className="text-center py-12 text-gray-500">暂无评分数据</div>
          : <Card className="bg-white border border-gray-200 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-gray-100"><h3 className="font-bold text-gray-900">当期排行榜</h3></div>
            <div className="overflow-x-auto"><table className="w-full">
              <thead><tr className="border-b border-gray-100 bg-gray-50">{["排名","歌曲","歌手/DJ","推荐人","平均分","总分","评分人数"].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600">{h}</th>)}</tr></thead>
              <tbody>{historyRanking.map((song) => (
                <tr key={song.id} className="border-b border-gray-100 hover:bg-blue-50 transition-colors">
                  <td className="px-4 py-3"><div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${rankBg[song.rank - 1] || "bg-blue-400"}`}>{song.rank}</div></td>
                  <td className="px-4 py-3 font-semibold text-gray-900">{song.title}</td>
                  <td className="px-4 py-3 text-gray-600 text-sm">{song.artistName}</td>
                  <td className="px-4 py-3 text-gray-600 text-sm">{song.recommenderName}</td>
                  <td className="px-4 py-3 font-bold text-blue-600">{song.averageScore.toFixed(1)}</td>
                  <td className="px-4 py-3 text-gray-700 text-sm">{song.totalScore.toFixed(0)}</td>
                  <td className="px-4 py-3 text-gray-700 text-sm">{song.scoreCount}</td>
                </tr>
              ))}</tbody>
            </table></div>
          </Card>}
        </div>
      </div>
    );
    return (
      <div className="min-h-screen bg-white">
        <NavBar title="历史评选" onBack={() => setCurrentPage("home")} />
        <div className="max-w-4xl mx-auto px-4 py-6">
          {isLoading ? <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
          : !periods?.length ? <div className="text-center py-20 text-gray-500"><History className="w-12 h-12 mx-auto mb-4 text-gray-300" /><p>暂无历史评选记录</p></div>
          : <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{periods.map((period) => (
            <Card key={period.id} onClick={() => setSelectedHistoryPeriodId(period.id)} className="bg-white border border-gray-200 hover:border-blue-300 hover:shadow-md cursor-pointer transition-all">
              <div className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-gray-900">{period.title}</h3>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${period.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{period.isActive ? "进行中" : "已完成"}</span>
                </div>
                <p className="text-sm text-gray-500 mb-4">{new Date(period.startDate).toLocaleDateString("zh-CN")} — {new Date(period.endDate).toLocaleDateString("zh-CN")}</p>
                <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg">查看详情 →</Button>
              </div>
            </Card>
          ))}</div>}
        </div>
      </div>
    );
  };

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
      const toBase64 = async (f: File) => { const buf = await f.arrayBuffer(); const bytes = new Uint8Array(buf); let binary = ''; bytes.forEach(b => { binary += String.fromCharCode(b); }); return btoa(binary); };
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
      <div className="min-h-screen bg-white">
        <NavBar title="管理后台" onBack={() => setCurrentPage("home")} />
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Tabs defaultValue="songs" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-gray-100 rounded-xl p-1 mb-6">
              {[["songs","上传歌曲"],["period","创建评选"],["export","导出数据"],["periods","期次管理"]].map(([v,l]) => (
                <TabsTrigger key={v} value={v} className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm text-sm">{l}</TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="songs">
              <Card className="bg-white border border-gray-200 p-6 shadow-sm">
                <h3 className="text-base font-bold text-gray-900 mb-5">上传歌曲</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">选择评选期次 <span className="text-red-500">*</span></label>
                    <select value={uploadPeriodId || ""} onChange={(e) => setUploadPeriodId(Number(e.target.value))} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-blue-500">
                      <option value="">请选择期次</option>
                      {periods?.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {[["title","歌曲名称"],["artistName","歌手/DJ"],["recommenderName","推荐人"],["style","风格（可选）"]].map(([key,label]) => (
                      <div key={key}>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}{!label.includes("可选") && <span className="text-red-500"> *</span>}</label>
                        <input type="text" value={songForm[key as keyof typeof songForm]} onChange={(e) => setSongForm((f) => ({ ...f, [key]: e.target.value }))} placeholder={`输入${label.replace("（可选）","")}`} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500" />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">音频文件 <span className="text-red-500">*</span></label>
                    <div className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${audioFile ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:border-blue-300 hover:bg-blue-50"}`}
                      onClick={() => audioInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setAudioFile(f); }}>
                      <input ref={audioInputRef} type="file" accept="audio/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setAudioFile(f); }} />
                      <Music className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      {audioFile ? <p className="text-sm text-blue-600 font-medium">{audioFile.name}</p> : <><p className="text-sm text-gray-600 font-medium">点击或拖拽上传音频文件</p><p className="text-xs text-gray-400 mt-1">支持 MP3、WAV、M4A 等格式</p></>}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">封面图片（可选）</label>
                    <div className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${coverFile ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:border-blue-300 hover:bg-blue-50"}`}
                      onClick={() => coverInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setCoverFile(f); }}>
                      <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setCoverFile(f); }} />
                      {coverFile ? <p className="text-sm text-blue-600 font-medium">{coverFile.name}</p> : <p className="text-sm text-gray-500">点击或拖拽上传封面图片</p>}
                    </div>
                  </div>
                  <Button onClick={handleUploadSong} disabled={uploading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl">
                    {uploading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />上传中...</> : <><Upload className="w-4 h-4 mr-2" />上传歌曲</>}
                  </Button>
                </div>
              </Card>
            </TabsContent>
            <TabsContent value="period">
              <Card className="bg-white border border-gray-200 p-6 shadow-sm">
                <h3 className="text-base font-bold text-gray-900 mb-5">创建新评选</h3>
                <div className="space-y-4">
                  {[["title","评选名称","例如：2026年6月评选","text"],["month","月份（YYYY-MM）","例如：2026-06","text"],["startDate","开始时间","","datetime-local"],["endDate","结束时间","","datetime-local"]].map(([key,label,placeholder,type]) => (
                    <div key={key}>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label} <span className="text-red-500">*</span></label>
                      <input type={type} value={newPeriod[key as keyof typeof newPeriod] as string} onChange={(e) => setNewPeriod((p) => ({ ...p, [key]: e.target.value }))} placeholder={placeholder} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500" />
                    </div>
                  ))}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={newPeriod.isActive} onChange={(e) => setNewPeriod((p) => ({ ...p, isActive: e.target.checked }))} className="w-4 h-4 accent-blue-600" />
                    <span className="text-sm text-gray-700">设为当前激活评选</span>
                  </label>
                  <Button onClick={() => createPeriodMutation.mutate(newPeriod)} disabled={createPeriodMutation.isPending} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl">
                    {createPeriodMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}创建评选
                  </Button>
                </div>
              </Card>
            </TabsContent>
            <TabsContent value="export">
              <Card className="bg-white border border-gray-200 p-6 shadow-sm">
                <h3 className="text-base font-bold text-gray-900 mb-5">导出评分数据</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">选择评选期次</label>
                    <select value={exportPeriodId || ""} onChange={(e) => setExportPeriodId(Number(e.target.value))} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-blue-500">
                      <option value="">请选择期次</option>
                      {periods?.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                    </select>
                  </div>
                  <p className="text-sm text-gray-500">导出包含：歌曲名、歌手/DJ、推荐人、评委姓名、评分、评论、时间</p>
                  <Button onClick={handleExport} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl">
                    <Download className="w-4 h-4 mr-2" />导出 CSV
                  </Button>
                </div>
              </Card>
            </TabsContent>
            <TabsContent value="periods">
              <Card className="bg-white border border-gray-200 overflow-hidden shadow-sm">
                <div className="p-4 border-b border-gray-100"><h3 className="font-bold text-gray-900">所有评选期次</h3></div>
                {!periods?.length ? <div className="text-center py-12 text-gray-500">暂无评选期次</div>
                : <div className="divide-y divide-gray-100">{periods.map((period) => (
                  <div key={period.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{period.title}</p>
                      <p className="text-sm text-gray-500">{new Date(period.startDate).toLocaleDateString("zh-CN")} — {new Date(period.endDate).toLocaleDateString("zh-CN")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${period.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{period.isActive ? "进行中" : "已完成"}</span>
                      {!period.isActive && <Button size="sm" variant="outline" className="text-xs border-blue-200 text-blue-600 hover:bg-blue-50" onClick={() => setActiveMutation.mutate({ id: period.id })}>设为当前</Button>}
                    </div>
                  </div>
                ))}</div>}
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  };

  switch (currentPage) {
    case "songs": return <SongsPage />;
    case "song-detail": return <SongDetailPage />;
    case "ranking": return <RankingPage />;
    case "history": return <HistoryPage />;
    case "admin": return <AdminPage />;
    default: return <HomePage />;
  }
}
