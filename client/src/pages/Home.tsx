import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Music, BarChart3, Settings, LogOut, Play, Star } from "lucide-react";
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
  const [loginPassword, setLoginPassword] = useState("");
  const [adminPassword, setAdminPassword] = useState("admin123"); // 默认管理员密码
  const [adminNewPassword, setAdminNewPassword] = useState("");
  const [adminConfirmPassword, setAdminConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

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

  // 登录页面
  const LoginPage = () => {
    const [showPasswordInput, setShowPasswordInput] = useState(false);
    const [tempPassword, setTempPassword] = useState("");
    const [loginMode, setLoginMode] = useState<"judge" | "admin" | null>(null);

    const handleWechatLogin = (role: "judge" | "admin") => {
      setLoginMode(role);
      if (role === "judge") {
        // 模拟微信登录
        setUserName("微信用户");
        setUserAvatar("👤");
        setShowPasswordInput(false);
        setIsLoggedIn(true);
        setUserRole("judge");
        setCurrentPage("home");
      } else {
        // 管理员需要输入密码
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
      <div className="min-h-screen bg-white flex items-center justify-center p-4 relative overflow-hidden">
        {/* 背景装饰 - 音符和乐器 */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <img
            src="https://d2xsxph8kpxj0f.cloudfront.net/310519663437114596/DujWAN2hRcbRYsDBQdjKQc/music-icons-decoration-Lfkx4FYyt68NZMwAFBfYE2.webp"
            alt=""
            className="w-full h-full object-cover"
          />
        </div>

        <Card className="w-full max-w-md bg-white border border-gray-200 shadow-lg relative z-10">
          <div className="p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 mb-4">
                <Music className="w-8 h-8 text-blue-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">合众文化</h1>
              <p className="text-gray-600">歌曲评分系统</p>
            </div>

            {!showPasswordInput ? (
              <div className="space-y-4">
                <Button
                  onClick={() => handleWechatLogin("judge")}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  微信登录（评委）
                </Button>
                <Button
                  onClick={() => handleWechatLogin("admin")}
                  variant="outline"
                  className="w-full border-blue-600 text-blue-600 hover:bg-blue-50"
                >
                  管理员登录
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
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
                    className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                  {passwordError && (
                    <p className="text-red-600 text-sm mt-2">{passwordError}</p>
                  )}
                </div>
                <Button
                  onClick={handleAdminLogin}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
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
                  className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  返回
                </Button>
              </div>
            )}

            <p className="text-xs text-gray-500 text-center mt-6">
              这是 MVP 预览版本，评委可直接登录，管理员默认密码：admin123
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
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-lg">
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
            className="text-gray-600 hover:text-gray-900"
          >
            <LogOut className="w-4 h-4 mr-2" />
            退出
          </Button>
        </div>
      </div>

      {/* 背景装饰 */}
      <div className="absolute top-20 right-0 opacity-10 pointer-events-none w-96 h-96">
        <img
          src="https://d2xsxph8kpxj0f.cloudfront.net/310519663437114596/DujWAN2hRcbRYsDBQdjKQc/musical-notes-pattern-gquZzCi85DRb797jod4k3t.webp"
          alt=""
          className="w-full h-full object-cover"
        />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">2026年5月评选</h2>
          <p className="text-gray-600">欢迎参与本月歌曲评分</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card
            onClick={() => setCurrentPage("songs")}
            className="bg-white border border-gray-200 hover:border-blue-300 hover:shadow-lg cursor-pointer transition-all hover:scale-105"
          >
            <div className="p-6">
              <Music className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">待评分歌曲</h3>
              <p className="text-gray-600 text-sm mb-4">
                共 {mockSongs.length} 首歌曲等待评分
              </p>
              <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                开始评分
              </Button>
            </div>
          </Card>

          <Card
            onClick={() => setCurrentPage("ranking")}
            className="bg-white border border-gray-200 hover:border-blue-300 hover:shadow-lg cursor-pointer transition-all hover:scale-105"
          >
            <div className="p-6">
              <BarChart3 className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">排行榜</h3>
              <p className="text-gray-600 text-sm mb-4">实时排名统计结果</p>
              <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                查看排行
              </Button>
            </div>
          </Card>

          {userRole === "admin" && (
            <Card
              onClick={() => setCurrentPage("admin")}
              className="bg-white border border-gray-200 hover:border-blue-300 hover:shadow-lg cursor-pointer transition-all hover:scale-105"
            >
              <div className="p-6">
                <Settings className="w-8 h-8 text-blue-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">管理后台</h3>
                <p className="text-gray-600 text-sm mb-4">上传歌曲、管理评选</p>
                <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  进入管理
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
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            onClick={() => setCurrentPage("home")}
            variant="ghost"
            className="text-blue-600 hover:text-blue-700"
          >
            ← 返回首页
          </Button>
          <h1 className="text-xl font-bold text-gray-900">歌曲列表</h1>
          <div className="w-20"></div>
        </div>
      </div>

      {/* 背景装饰 */}
      <div className="absolute top-32 left-0 opacity-5 pointer-events-none w-96 h-96">
        <img
          src="https://d2xsxph8kpxj0f.cloudfront.net/310519663437114596/DujWAN2hRcbRYsDBQdjKQc/music-instruments-illustration-hajUn5T9AVLo87SgY737Yo.webp"
          alt=""
          className="w-full h-full object-cover"
        />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 relative z-10">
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
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {song.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">
                      {song.artist} • {song.recommender} 推荐 • {song.style}
                    </p>
                    <div className="flex items-center gap-4">
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          song.status === "已评分"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {song.status}
                      </span>
                      <span className="text-xs text-gray-600">
                        平均分: {song.averageScore.toFixed(1)} 分 ({song.scoreCount}
                        人评分)
                      </span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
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
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button
            onClick={() => setCurrentPage("songs")}
            variant="ghost"
            className="text-blue-600 hover:text-blue-700"
          >
            ← 返回列表
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="bg-white border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-8">
            {/* 左侧封面 */}
            <div className="flex flex-col items-center">
              <div className="w-48 h-48 rounded-lg bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center mb-4 shadow-md border border-gray-200">
                <Music className="w-24 h-24 text-blue-300 opacity-50" />
              </div>
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-2">
                <Play className="w-4 h-4 mr-2" />
                播放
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
              <p className="text-lg text-blue-600 mb-6">
                {currentSong?.artist}
              </p>

              <div className="space-y-3 mb-8">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">推荐人:</span>
                  <span className="text-gray-900 font-medium">{currentSong?.recommender}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">风格:</span>
                  <span className="text-gray-900 font-medium">{currentSong?.style}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">平均分:</span>
                  <span className="text-lg font-semibold text-blue-600">
                    {currentSong?.averageScore.toFixed(1)} 分
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">评分人数:</span>
                  <span className="text-gray-900 font-medium">{currentSong?.scoreCount} 人</span>
                </div>
              </div>

              {/* 评分区域 */}
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h3 className="text-gray-900 font-semibold mb-4">我的评分</h3>
                
                {/* 80分以下选项 */}
                <div className="mb-6">
                  <label className="flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all" 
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
                      className="w-5 h-5 cursor-pointer"
                    />
                    <span className="text-gray-900 font-medium">80分以下</span>
                  </label>
                </div>

                {/* 81-100分选项 */}
                <div className="mb-6">
                  <p className="text-sm text-gray-700 mb-3">81-100分</p>
                  <div className="grid grid-cols-5 gap-2">
                    {Array.from({ length: 20 }, (_, i) => 81 + i).map((num) => (
                      <button
                        key={num}
                        onClick={() => setScore(num)}
                        className={`py-2 px-1 rounded font-semibold text-sm transition-all ${
                          score === num
                            ? "bg-blue-600 text-white scale-105 shadow-md"
                            : "bg-white border border-gray-300 text-gray-700 hover:border-blue-400"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm text-gray-700 mb-2">
                    评论（可选）
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="分享你的想法..."
                    className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    rows={3}
                  />
                </div>

                <div className="text-sm text-gray-600 mb-4">
                  {score === 'below80' ? (
                    <span>已选择：80分以下</span>
                  ) : typeof score === 'number' ? (
                    <span>已选择：{score}分</span>
                  ) : (
                    <span>请选择评分</span>
                  )}
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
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
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            onClick={() => setCurrentPage("home")}
            variant="ghost"
            className="text-blue-600 hover:text-blue-700"
          >
            ← 返回首页
          </Button>
          <h1 className="text-xl font-bold text-gray-900">排行榜</h1>
          <div className="w-20"></div>
        </div>
      </div>

      {/* 背景装饰 */}
      <div className="absolute top-32 right-0 opacity-5 pointer-events-none w-96 h-96">
        <img
          src="https://d2xsxph8kpxj0f.cloudfront.net/310519663437114596/DujWAN2hRcbRYsDBQdjKQc/music-icons-decoration-Lfkx4FYyt68NZMwAFBfYE2.webp"
          alt=""
          className="w-full h-full object-cover"
        />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 relative z-10">
        <Card className="bg-white border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    排名
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    歌曲
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    歌手
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    推荐人
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                    平均分
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                    总分
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                    评分人数
                  </th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((song) => (
                  <tr
                    key={song.id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-sm">
                        {song.rank}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-medium">
                      {song.title}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{song.artist}</td>
                    <td className="px-6 py-4 text-gray-600">{song.recommender}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-lg font-bold text-blue-600">
                        {song.averageScore.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-700">
                      {song.totalScore}
                    </td>
                    <td className="px-6 py-4 text-center text-gray-700">
                      {song.scoreCount}
                    </td>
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
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            onClick={() => setCurrentPage("home")}
            variant="ghost"
            className="text-blue-600 hover:text-blue-700"
          >
            ← 返回首页
          </Button>
          <h1 className="text-xl font-bold text-gray-900">管理后台</h1>
          <Button
            onClick={() => setIsLoggedIn(false)}
            variant="ghost"
            size="sm"
            className="text-gray-600 hover:text-gray-900"
          >
            <LogOut className="w-4 h-4 mr-2" />
            退出
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <Tabs defaultValue="songs" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-gray-100 border border-gray-200">
            <TabsTrigger value="songs" className="data-[state=active]:bg-white data-[state=active]:text-blue-600">
              管理歌曲
            </TabsTrigger>
            <TabsTrigger value="period" className="data-[state=active]:bg-white data-[state=active]:text-blue-600">
              创建评选
            </TabsTrigger>
            <TabsTrigger value="export" className="data-[state=active]:bg-white data-[state=active]:text-blue-600">
              导出数据
            </TabsTrigger>
            <TabsTrigger value="password" className="data-[state=active]:bg-white data-[state=active]:text-blue-600">
              修改密码
            </TabsTrigger>
          </TabsList>

          <TabsContent value="songs" className="mt-6">
            <Card className="bg-white border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">上传歌曲</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    歌曲名称
                  </label>
                  <input
                    type="text"
                    placeholder="输入歌曲名称"
                    className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">
                      歌手/DJ
                    </label>
                    <input
                      type="text"
                      placeholder="输入歌手名称"
                      className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">
                      推荐人
                    </label>
                    <input
                      type="text"
                      placeholder="输入推荐人名称"
                      className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    上传音频文件
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 cursor-pointer transition-colors">
                    <Music className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">
                      点击或拖拽上传音频文件
                    </p>
                  </div>
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  上传歌曲
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="period" className="mt-6">
            <Card className="bg-white border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">创建新评选</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    评选名称
                  </label>
                  <input
                    type="text"
                    placeholder="例如：2026年5月评选"
                    className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">
                      开始时间
                    </label>
                    <input
                      type="datetime-local"
                      className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">
                      结束时间
                    </label>
                    <input
                      type="datetime-local"
                      className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  创建评选
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="export" className="mt-6">
            <Card className="bg-white border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">导出评分数据</h3>
              <p className="text-gray-600 mb-6">
                选择要导出的评选和格式，系统将生成相应的数据文件。
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    选择评选
                  </label>
                  <select className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
                    <option>2026年5月评选</option>
                    <option>2026年4月评选</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    导出格式
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="format"
                        defaultChecked
                        className="w-4 h-4"
                      />
                      <span className="text-gray-900">CSV</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="format" className="w-4 h-4" />
                      <span className="text-gray-900">Excel</span>
                    </label>
                  </div>
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  导出数据
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="password" className="mt-6">
            <Card className="bg-white border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">修改登录密码</h3>
              <p className="text-gray-600 mb-6">
                修改管理员登录密码，防止公司外人员登录。
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    新密码
                  </label>
                  <input
                    type="password"
                    value={adminNewPassword}
                    onChange={(e) => setAdminNewPassword(e.target.value)}
                    placeholder="输入新密码"
                    className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    确认密码
                  </label>
                  <input
                    type="password"
                    value={adminConfirmPassword}
                    onChange={(e) => setAdminConfirmPassword(e.target.value)}
                    placeholder="再次输入新密码"
                    className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <Button
                  onClick={() => {
                    if (adminNewPassword === adminConfirmPassword && adminNewPassword) {
                      setAdminPassword(adminNewPassword);
                      setAdminNewPassword("");
                      setAdminConfirmPassword("");
                      alert("密码已更新");
                    } else {
                      alert("两次输入的密码不一致或为空");
                    }
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  更新密码
                </Button>
                <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm text-blue-700">
                  <p className="font-semibold mb-1">当前密码：{adminPassword}</p>
                  <p>修改后，下次登录需要使用新密码</p>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );

  // 页面路由
  return (
    <div className="bg-white">
      {!isLoggedIn && <LoginPage />}
      {isLoggedIn && currentPage === "home" && <HomePage />}
      {isLoggedIn && currentPage === "songs" && <SongsPage />}
      {isLoggedIn && currentPage === "song-detail" && <SongDetailPage />}
      {isLoggedIn && currentPage === "ranking" && <RankingPage />}
      {isLoggedIn && currentPage === "admin" && <AdminPage />}
    </div>
  );
}
