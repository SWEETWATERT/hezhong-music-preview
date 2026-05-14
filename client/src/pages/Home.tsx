import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Music, BarChart3, Settings, LogOut, Play, Star, Trophy, Download, Upload } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [currentPage, setCurrentPage] = useState("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState("judge");
  const [currentSong, setCurrentSong] = useState<any>(null);
  const [score, setScore] = useState<number | string>(0);
  const [comment, setComment] = useState("");
  const [userName, setUserName] = useState("");
  const [userAvatar, setUserAvatar] = useState("");
  const [adminPassword, setAdminPassword] = useState("admin123");
  const [selectedHistoryPeriod, setSelectedHistoryPeriod] = useState<any>(null);

  // 历史评选数据
  const historyPeriods = [
    {
      id: 1,
      title: "2026年5月评选",
      month: "2026-05",
      startDate: "2026-05-01",
      endDate: "2026-05-31",
      status: "进行中",
      songCount: 3,
      participantCount: 5,
      createdAt: "2026-05-01",
    },
    {
      id: 2,
      title: "2026年4月评选",
      month: "2026-04",
      startDate: "2026-04-01",
      endDate: "2026-04-30",
      status: "已完成",
      songCount: 5,
      participantCount: 8,
      createdAt: "2026-04-01",
    },
    {
      id: 3,
      title: "2026年3月评选",
      month: "2026-03",
      startDate: "2026-03-01",
      endDate: "2026-03-31",
      status: "已完成",
      songCount: 4,
      participantCount: 6,
      createdAt: "2026-03-01",
    },
    {
      id: 4,
      title: "2026年2月评选",
      month: "2026-02",
      startDate: "2026-02-01",
      endDate: "2026-02-28",
      status: "已完成",
      songCount: 3,
      participantCount: 5,
      createdAt: "2026-02-01",
    },
  ];

  // Mock data
  const mockSongs = [
    {
      id: 1,
      title: "夜空中最亮的星",
      artist: "逃跑计划",
      recommender: "张三",
      style: "摇滚",
      status: "未评分",
      totalScore: 45,
      scoreCount: 5,
      averageScore: 9.0,
    },
    {
      id: 2,
      title: "光年之外",
      artist: "邓紫棋",
      recommender: "李四",
      style: "流行",
      status: "已评分",
      totalScore: 48,
      scoreCount: 5,
      averageScore: 9.6,
    },
    {
      id: 3,
      title: "起风了",
      artist: "买辣椒也用券",
      recommender: "王五",
      style: "民谣",
      status: "未评分",
      totalScore: 42,
      scoreCount: 5,
      averageScore: 8.4,
    },
  ];

  const ranking = mockSongs
    .sort((a, b) => b.averageScore - a.averageScore)
    .map((song, idx) => ({
      ...song,
      rank: idx + 1,
    }));

  // 历史评选排行榜（模拟数据）
  const getHistoryRanking = (periodId: number) => {
    // 这里可以根据 periodId 返回不同的历史数据
    return ranking.slice(0, 3).map((song, idx) => ({
      ...song,
      averageScore: (9.0 - idx * 0.3),
      totalScore: Math.floor((9.0 - idx * 0.3) * 5),
      scoreCount: 5 - idx,
    }));
  };

  // 登录页面
  const LoginPage = () => {
    const [showPasswordInput, setShowPasswordInput] = useState(false);
    const [tempPassword, setTempPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const handleWechatLogin = (role: "judge" | "admin") => {
      if (role === "judge") {
        setUserName("微信用户");
        setUserAvatar("👤");
        setShowPasswordInput(false);
        setIsLoggedIn(true);
        setUserRole("judge");
        setCurrentPage("home");
      } else {
        setShowPasswordInput(true);
      }
    };

    const handleAdminLogin = () => {
      if (tempPassword === adminPassword) {
        setUserName("管理员");
        setUserAvatar("👨‍💼");
        setIsLoggedIn(true);
        setUserRole("admin");
        setCurrentPage("admin");
        setPasswordError("");
      } else {
        setPasswordError("密码错误，请重试");
      }
    };

    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4 relative overflow-hidden">
        {/* 背景装饰 */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-200 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl"></div>
        </div>

        <Card className="w-full max-w-md bg-white border border-gray-200 shadow-2xl relative z-10">
          <div className="p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4 shadow-md">
                <Music className="w-8 h-8 text-blue-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">合众文化</h1>
              <p className="text-gray-600 text-sm">歌曲评分系统</p>
              <p className="text-gray-500 text-xs mt-2">以乐之名·评见价值</p>
            </div>

            {!showPasswordInput ? (
              <div className="space-y-4">
                <Button
                  onClick={() => handleWechatLogin("judge")}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium h-12 rounded-lg transition-all"
                >
                  <Music className="w-4 h-4 mr-2" />
                  微信登录（评委）
                </Button>
                <Button
                  onClick={() => handleWechatLogin("admin")}
                  variant="outline"
                  className="w-full border-blue-600 text-blue-600 hover:bg-blue-50 font-medium h-12 rounded-lg"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  管理员登录
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2 font-medium">
                    管理员密码
                  </label>
                  <input
                    type="password"
                    value={tempPassword}
                    onChange={(e) => {
                      setTempPassword(e.target.value);
                      setPasswordError("");
                    }}
                    placeholder="输入管理员密码"
                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  />
                  {passwordError && (
                    <p className="text-red-600 text-sm mt-2">{passwordError}</p>
                  )}
                </div>
                <Button
                  onClick={handleAdminLogin}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium h-12 rounded-lg transition-all"
                >
                  登录
                </Button>
                <Button
                  onClick={() => {
                    setShowPasswordInput(false);
                    setTempPassword("");
                    setPasswordError("");
                  }}
                  variant="outline"
                  className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 font-medium h-12 rounded-lg"
                >
                  返回
                </Button>
              </div>
            )}

            <p className="text-xs text-gray-500 text-center mt-6 leading-relaxed">
              这是 MVP 预览版本，评委可直接登录<br />
              管理员默认密码：<span className="font-mono text-gray-700">admin123</span>
            </p>
          </div>
        </Card>
      </div>
    );
  };

  // 首页
  const HomePage = () => (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-lg font-bold text-white shadow-md">
              {userAvatar}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">合众文化</h1>
              <p className="text-xs text-gray-600">{userName}</p>
            </div>
          </div>
          <Button
            onClick={() => {
              setIsLoggedIn(false);
              setCurrentPage("login");
              setUserName("");
              setUserAvatar("");
            }}
            variant="ghost"
            size="sm"
            className="text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          >
            <LogOut className="w-4 h-4 mr-2" />
            退出
          </Button>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="relative h-64 bg-gradient-to-r from-blue-600 to-blue-400 overflow-hidden">
        <img
          src="https://d2xsxph8kpxj0f.cloudfront.net/310519663437114596/DujWAN2hRcbRYsDBQdjKQc/hero-banner-music-5y3amtNQsBmqTJTBYH9E5j.webp"
          alt="banner"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white">
            <h2 className="text-4xl font-bold mb-2">2026年5月评选</h2>
            <p className="text-lg opacity-90">欢迎参与本月歌曲评分</p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 待评分歌曲 */}
          <Card
            onClick={() => setCurrentPage("songs")}
            className="bg-white border border-gray-200 hover:border-blue-400 hover:shadow-xl cursor-pointer transition-all duration-300 hover:scale-105 group"
          >
            <div className="p-8">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                <Music className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">待评分歌曲</h3>
              <p className="text-gray-600 text-sm mb-6">
                共 {mockSongs.length} 首歌曲等待您的评分
              </p>
              <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                开始评分 →
              </Button>
            </div>
          </Card>

          {/* 排行榜 */}
          <Card
            onClick={() => setCurrentPage("ranking")}
            className="bg-white border border-gray-200 hover:border-blue-400 hover:shadow-xl cursor-pointer transition-all duration-300 hover:scale-105 group"
          >
            <div className="p-8">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                <Trophy className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">排行榜</h3>
              <p className="text-gray-600 text-sm mb-6">实时排名统计结果</p>
              <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                查看排行 →
              </Button>
            </div>
          </Card>

          {/* 管理后台 */}
          {/* 历史评选 */}
          <Card
            onClick={() => setCurrentPage("history")}
            className="bg-white border border-gray-200 hover:border-blue-400 hover:shadow-xl cursor-pointer transition-all duration-300 hover:scale-105 group"
          >
            <div className="p-8">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">历史评选</h3>
              <p className="text-gray-600 text-sm mb-6">查看往期评选记录</p>
              <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                查看历史 →
              </Button>
            </div>
          </Card>

          {userRole === "admin" && (
            <Card
              onClick={() => setCurrentPage("admin")}
              className="bg-white border border-gray-200 hover:border-blue-400 hover:shadow-xl cursor-pointer transition-all duration-300 hover:scale-105 group"
            >
              <div className="p-8">
                <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                  <Settings className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">管理后台</h3>
                <p className="text-gray-600 text-sm mb-6">上传歌曲、管理评选</p>
                <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  进入管理 →
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );

  // 歌曲列表页
  const SongsPage = () => (
    <div className="min-h-screen bg-white">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            onClick={() => setCurrentPage("home")}
            variant="ghost"
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
          >
            ← 返回首页
          </Button>
          <h1 className="text-xl font-bold text-gray-900">歌曲列表</h1>
          <div className="w-20"></div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="space-y-4">
          {mockSongs.map((song) => (
            <Card
              key={song.id}
              className="bg-white border border-gray-200 hover:border-blue-300 hover:shadow-md cursor-pointer transition-all"
              onClick={() => {
                setCurrentSong(song);
                setCurrentPage("song-detail");
              }}
            >
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {song.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">
                      {song.artist} • {song.recommender} 推荐 • {song.style}
                    </p>
                    <div className="flex items-center gap-4">
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-medium ${
                          song.status === "已评分"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {song.status}
                      </span>
                      <span className="text-xs text-gray-600">
                        平均分: {song.averageScore.toFixed(1)} 分 ({song.scoreCount}人评分)
                      </span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentSong(song);
                      setCurrentPage("song-detail");
                    }}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    试听评分
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  // 歌曲详情页
  const SongDetailPage = () => (
    <div className="min-h-screen bg-white">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button
            onClick={() => setCurrentPage("songs")}
            variant="ghost"
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
          >
            ← 返回列表
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="bg-white border border-gray-200 overflow-hidden shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8">
            {/* 左侧封面 */}
            <div className="flex flex-col items-center">
              <div className="w-48 h-48 rounded-xl bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center mb-6 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
                <Music className="w-24 h-24 text-blue-300 opacity-50" />
              </div>
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-3 h-11 rounded-lg">
                <Play className="w-4 h-4 mr-2" />
                播放试听
              </Button>
              <p className="text-xs text-gray-600 text-center">
                点击播放试听歌曲
              </p>
            </div>

            {/* 右侧信息 */}
            <div className="md:col-span-2">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                {currentSong?.title}
              </h2>
              <p className="text-lg text-blue-600 font-medium mb-8">
                {currentSong?.artist}
              </p>

              <div className="space-y-4 mb-8 pb-8 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">推荐人:</span>
                  <span className="text-gray-900 font-semibold">{currentSong?.recommender}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">风格:</span>
                  <span className="text-gray-900 font-semibold">{currentSong?.style}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">平均分:</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {currentSong?.averageScore.toFixed(1)} 分
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">评分人数:</span>
                  <span className="text-gray-900 font-semibold">{currentSong?.scoreCount} 人</span>
                </div>
              </div>

              {/* 评分区域 */}
              <div className="bg-gradient-to-br from-blue-50 to-white rounded-xl p-6 border border-blue-200">
                <h3 className="text-gray-900 font-bold mb-6 text-lg">我的评分</h3>
                
                {/* 80分以下选项 */}
                <div className="mb-8">
                  <label 
                    className="flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all hover:bg-blue-50" 
                    style={{
                      borderColor: score === 'below80' ? '#2563eb' : '#e5e7eb',
                      backgroundColor: score === 'below80' ? '#eff6ff' : '#ffffff'
                    }}
                    onClick={() => setScore('below80')}
                  >
                    <input
                      type="radio"
                      name="score-group"
                      checked={score === 'below80'}
                      onChange={() => setScore('below80')}
                      className="w-5 h-5 cursor-pointer accent-blue-600"
                    />
                    <span className="text-gray-900 font-semibold">80分以下</span>
                  </label>
                </div>

                {/* 81-100分选项 */}
                <div className="mb-8">
                  <p className="text-sm text-gray-700 mb-4 font-semibold">81-100分</p>
                  <div className="grid grid-cols-5 gap-2">
                    {Array.from({ length: 20 }, (_, i) => 81 + i).map((num) => (
                      <button
                        key={num}
                        onClick={() => setScore(num)}
                        className={`py-3 px-2 rounded-lg font-bold text-sm transition-all ${
                          score === num
                            ? "bg-blue-600 text-white scale-105 shadow-lg"
                            : "bg-white border-2 border-gray-300 text-gray-700 hover:border-blue-400 hover:bg-blue-50"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm text-gray-700 mb-2 font-medium">
                    评论（可选）
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="分享你对这首歌的想法..."
                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all resize-none"
                    rows={3}
                  />
                </div>

                <div className="text-sm text-gray-600 mb-6 p-3 bg-white rounded-lg border border-gray-200">
                  {score === 'below80' ? (
                    <span className="font-medium">✓ 已选择：80分以下</span>
                  ) : typeof score === 'number' ? (
                    <span className="font-medium">✓ 已选择：{score}分</span>
                  ) : (
                    <span>请选择评分</span>
                  )}
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-lg transition-all">
                  <Star className="w-4 h-4 mr-2" />
                  提交评分
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  // 排行榜页
  const RankingPage = () => (
    <div className="min-h-screen bg-white">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            onClick={() => setCurrentPage("home")}
            variant="ghost"
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
          >
            ← 返回首页
          </Button>
          <h1 className="text-xl font-bold text-gray-900">排行榜</h1>
          <div className="w-20"></div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* 前三名特殊显示 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {ranking.slice(0, 3).map((song) => (
            <div key={song.id} className="relative">
              {song.rank === 1 && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <div className="bg-yellow-400 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg">
                    🏆 第一名
                  </div>
                </div>
              )}
              <Card className={`bg-white border-2 overflow-hidden transition-all ${
                song.rank === 1 
                  ? 'border-yellow-400 shadow-2xl scale-105' 
                  : song.rank === 2 
                  ? 'border-gray-400 shadow-lg' 
                  : 'border-orange-400 shadow-lg'
              }`}>
                <div className={`p-6 text-center ${
                  song.rank === 1 
                    ? 'bg-gradient-to-b from-yellow-50 to-white' 
                    : song.rank === 2 
                    ? 'bg-gradient-to-b from-gray-50 to-white' 
                    : 'bg-gradient-to-b from-orange-50 to-white'
                }`}>
                  <div className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-2xl text-white shadow-lg ${
                    song.rank === 1 
                      ? 'bg-yellow-400' 
                      : song.rank === 2 
                      ? 'bg-gray-400' 
                      : 'bg-orange-400'
                  }`}>
                    {song.rank}
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 mb-1">{song.title}</h3>
                  <p className="text-sm text-gray-600 mb-4">{song.artist}</p>
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {song.averageScore.toFixed(1)}
                  </div>
                  <p className="text-xs text-gray-600">
                    {song.scoreCount} 人评分 • 总分 {song.totalScore}
                  </p>
                </div>
              </Card>
            </div>
          ))}
        </div>

        {/* 完整排行表 */}
        <Card className="bg-white border border-gray-200 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">排名</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">歌曲</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">歌手</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">推荐人</th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-gray-900">平均分</th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-gray-900">总分</th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-gray-900">评分人数</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((song) => (
                  <tr
                    key={song.id}
                    className="border-b border-gray-200 hover:bg-blue-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm text-white ${
                        song.rank === 1 
                          ? 'bg-yellow-400' 
                          : song.rank === 2 
                          ? 'bg-gray-400' 
                          : song.rank === 3 
                          ? 'bg-orange-400' 
                          : 'bg-blue-400'
                      }`}>
                        {song.rank}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-semibold">{song.title}</td>
                    <td className="px-6 py-4 text-gray-600">{song.artist}</td>
                    <td className="px-6 py-4 text-gray-600">{song.recommender}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-lg font-bold text-blue-600">
                        {song.averageScore.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-700 font-medium">{song.totalScore}</td>
                    <td className="px-6 py-4 text-center text-gray-700 font-medium">{song.scoreCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );

  // 管理后台页
  const AdminPage = () => (
    <div className="min-h-screen bg-white">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            onClick={() => setCurrentPage("home")}
            variant="ghost"
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
          >
            ← 返回首页
          </Button>
          <h1 className="text-xl font-bold text-gray-900">管理后台</h1>
          <Button
            onClick={() => setIsLoggedIn(false)}
            variant="ghost"
            size="sm"
            className="text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          >
            <LogOut className="w-4 h-4 mr-2" />
            退出
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <Tabs defaultValue="songs" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-gray-100 border border-gray-200 rounded-lg p-1">
            <TabsTrigger value="songs" className="rounded data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm">
              管理歌曲
            </TabsTrigger>
            <TabsTrigger value="period" className="rounded data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm">
              创建评选
            </TabsTrigger>
            <TabsTrigger value="export" className="rounded data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm">
              导出数据
            </TabsTrigger>
            <TabsTrigger value="password" className="rounded data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm">
              修改密码
            </TabsTrigger>
          </TabsList>

          <TabsContent value="songs" className="mt-6">
            <Card className="bg-white border border-gray-200 p-8 shadow-lg">
              <h3 className="text-lg font-bold text-gray-900 mb-6">上传歌曲</h3>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    歌曲名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="输入歌曲名称"
                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      歌手/DJ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="输入歌手名称"
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      推荐人 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="输入推荐人名称"
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    上传音频文件 <span className="text-red-500">*</span>
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 hover:bg-blue-50 cursor-pointer transition-all">
                    <Music className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 font-medium">
                      点击或拖拽上传音频文件
                    </p>
                    <p className="text-xs text-gray-500 mt-1">支持 MP3, WAV 等格式</p>
                  </div>
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-lg transition-all">
                  <Upload className="w-4 h-4 mr-2" />
                  上传歌曲
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="period" className="mt-6">
            <Card className="bg-white border border-gray-200 p-8 shadow-lg">
              <h3 className="text-lg font-bold text-gray-900 mb-6">创建新评选</h3>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    评选名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="例如：2026年5月评选"
                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      开始时间 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="datetime-local"
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      结束时间 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="datetime-local"
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                    />
                  </div>
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-lg transition-all">
                  创建评选
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="export" className="mt-6">
            <Card className="bg-white border border-gray-200 p-8 shadow-lg">
              <h3 className="text-lg font-bold text-gray-900 mb-6">导出评分数据</h3>
              <p className="text-gray-600 mb-6">
                选择要导出的评选和格式，系统将生成相应的数据文件。
              </p>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    选择评选
                  </label>
                  <select className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all">
                    <option>2026年5月评选</option>
                    <option>2026年4月评选</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    导出格式
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="format"
                        defaultChecked
                        className="w-4 h-4 accent-blue-600"
                      />
                      <span className="text-gray-900 font-medium">CSV</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="format" className="w-4 h-4 accent-blue-600" />
                      <span className="text-gray-900 font-medium">Excel</span>
                    </label>
                  </div>
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-lg transition-all">
                  <Download className="w-4 h-4 mr-2" />
                  导出数据
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="password" className="mt-6">
            <Card className="bg-white border border-gray-200 p-8 shadow-lg">
              <h3 className="text-lg font-bold text-gray-900 mb-6">修改管理员密码</h3>
              <div className="space-y-5 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    当前密码 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    placeholder="输入当前密码"
                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    新密码 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    placeholder="输入新密码"
                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    确认新密码 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    placeholder="确认新密码"
                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  />
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-lg transition-all">
                  修改密码
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );

  // 历史评选页
  const HistoryPage = () => (
    <div className="min-h-screen bg-white">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            onClick={() => setCurrentPage("home")}
            variant="ghost"
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
          >
            ← 返回首页
          </Button>
          <h1 className="text-xl font-bold text-gray-900">历史评选</h1>
          <div className="w-20"></div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {selectedHistoryPeriod ? (
          <div>
            {/* 返回按钮 */}
            <Button
              onClick={() => setSelectedHistoryPeriod(null)}
              variant="ghost"
              className="mb-6 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              ← 返回历史列表
            </Button>

            {/* 评选详情 */}
            <Card className="bg-white border border-gray-200 p-8 shadow-lg mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    {selectedHistoryPeriod.title}
                  </h2>
                  <p className="text-gray-600">
                    {selectedHistoryPeriod.startDate} 至 {selectedHistoryPeriod.endDate}
                  </p>
                </div>
                <div className={`px-4 py-2 rounded-full font-semibold text-white ${
                  selectedHistoryPeriod.status === "进行中" 
                    ? "bg-green-500" 
                    : "bg-gray-500"
                }`}>
                  {selectedHistoryPeriod.status}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-gray-600 text-sm mb-1">参选歌曲</p>
                  <p className="text-2xl font-bold text-blue-600">{selectedHistoryPeriod.songCount}</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-gray-600 text-sm mb-1">参评人数</p>
                  <p className="text-2xl font-bold text-blue-600">{selectedHistoryPeriod.participantCount}</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-gray-600 text-sm mb-1">评选状态</p>
                  <p className="text-lg font-bold text-blue-600">{selectedHistoryPeriod.status}</p>
                </div>
              </div>
            </Card>

            {/* 历史排行榜 */}
            <Card className="bg-white border border-gray-200 overflow-hidden shadow-lg">
              <div className="p-6 bg-gradient-to-r from-blue-50 to-white border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-900">当期排行榜</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">排名</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">歌曲</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">歌手</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">推荐人</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-900">平均分</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-900">总分</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-900">评分人数</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getHistoryRanking(selectedHistoryPeriod.id).map((song) => (
                      <tr
                        key={song.id}
                        className="border-b border-gray-200 hover:bg-blue-50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm text-white ${
                            song.rank === 1 
                              ? "bg-yellow-400" 
                              : song.rank === 2 
                              ? "bg-gray-400" 
                              : "bg-orange-400"
                          }`}>
                            {song.rank}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-900 font-semibold">{song.title}</td>
                        <td className="px-6 py-4 text-gray-600">{song.artist}</td>
                        <td className="px-6 py-4 text-gray-600">{song.recommender}</td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-lg font-bold text-blue-600">
                            {song.averageScore.toFixed(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center text-gray-700 font-medium">{song.totalScore}</td>
                        <td className="px-6 py-4 text-center text-gray-700 font-medium">{song.scoreCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        ) : (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">往期评选记录</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {historyPeriods.map((period) => (
                <Card
                  key={period.id}
                  onClick={() => setSelectedHistoryPeriod(period)}
                  className="bg-white border border-gray-200 hover:border-blue-400 hover:shadow-lg cursor-pointer transition-all group"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                          {period.title}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {period.startDate} 至 {period.endDate}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold text-white whitespace-nowrap ${
                        period.status === "进行中" 
                          ? "bg-green-500" 
                          : "bg-gray-500"
                      }`}>
                        {period.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">参选歌曲</p>
                        <p className="text-xl font-bold text-blue-600">{period.songCount}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">参评人数</p>
                        <p className="text-xl font-bold text-blue-600">{period.participantCount}</p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedHistoryPeriod(period);
                      }}
                    >
                      查看详情 →
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // 路由
  if (!isLoggedIn) {
    return <LoginPage />;
  }

  switch (currentPage) {
    case "home":
      return <HomePage />;
    case "songs":
      return <SongsPage />;
    case "song-detail":
      return <SongDetailPage />;
    case "ranking":
      return <RankingPage />;
    case "history":
      return <HistoryPage />;
    case "admin":
      return <AdminPage />;
    default:
      return <HomePage />;
  }
}
