---
title: 对舞萌DX 2027小团体PT的逆向研究
category: 逆向
---

> 显而易见的这次更新是极好的。

好这里初雪。简单总结一下这两天对最新最热 SDGB 1.60 的<a href="https://zh.wikipedia.org/wiki/%E5%B0%8F%E5%9B%A2%E4%BD%93">小团体</a><a href="https://zh.wikipedia.org/wiki/%E5%8A%9F%E8%83%BD_(%E8%BB%9F%E9%AB%94%E5%B7%A5%E7%A8%8B)">功能</a>的<a href="https://zh.wikipedia.org/wiki/%E9%80%86%E5%90%91%E5%B7%A5%E7%A8%8B">逆向</a><a href="https://zh.wikipedia.org/wiki/%E5%88%86%E6%9E%90">分析</a>。

# 小团体

<p align="center">
  <img src="images/wumengxiaotuanti.png" alt="" width="540" height="365">
</p>

显而易见的，这个大<a href="https://zh.wikipedia.org/wiki/%E7%89%88%E6%9C%AC">版本</a>成功的将<a href="https://maimai.sega.jp">日服</a>的<a href="https://zh.wikipedia.org/wiki/%E7%A4%BE%E5%9C%98">社团</a>功能整到了<a href="https://maimai.wahlap.com">国服</a>。~~小团体来袭~~

> 有一些奇异搞笑的是，这个小团体功能在创建的时候无法更改名称，需要创建完了之后再去net手动申请更改名称，并且名称更改需要审核。（审核这件事无可厚非，还记得摄像头怎么死的吗？）

这个小团体功能有一个排行榜，<a href="https://zh.wikipedia.org/wiki/%E7%8E%A9%E5%AE%B6">玩家</a>们需要努力拍打<a href="https://zh.wikipedia.org/wiki/Maimai">洗衣机</a>来获得这个PT用于冲榜。

<p align="center">
  <img src="images/小团体.png" alt="">
</p>

这里主要分析一下这个新<a href="https://zh.wikipedia.org/wiki/%E4%BF%AE%E8%A3%9C%E7%A8%8B%E5%BC%8F">更新</a>的PT机制。

# Shit

其实真的很简单。打开你从不知道<a href="https://zh.wikipedia.org/wiki/%E4%BA%92%E8%81%94%E7%BD%91">互联网</a>哪个地方找到的.app然后<a href="https://zh.wikipedia.org/wiki/%E5%85%8D%E6%9D%80%E6%8A%80%E6%9C%AF#%E5%8A%A0%E5%A3%B3%E8%84%B1%E5%A3%B3%E4%B8%8E%E5%8A%A0%E5%AF%86%E8%A7%A3%E5%AF%86">脱壳</a>里面的<a href="https://www.guardingpearsoftware.com/glossary/assembly-csharp">装配-锋利的C.动态链接库</a>，然后打开你的<a href="https://github.com/dnspy/dnspy">每日新闻间谍</a>或者其他什么的<a href="https://dotnet.microsoft.com/zh-cn/languages/csharp">锋利的C</a><a href="https://zh.wikipedia.org/wiki/%E5%8F%8D%E7%B7%A8%E8%AD%AF%E5%99%A8">反编译</a><a href="https://zh.wikipedia.org/wiki/%E8%BD%AF%E4%BB%B6">软体</a>。<a href="https://zh.wikipedia.org/wiki/%E6%90%9C%E7%B4%A2">搜索</a> `PT`<a href="https://zh.wikipedia.org/wiki/%E5%85%B3%E9%94%AE%E8%AF%8D">关键词</a>：  
然后呢我们顺着 `用户圆点数据列表` 往下看，就是 `数据保存进程.计算机科学` 的 `计算并添加圆点()`这个<a href="https://zh.wikipedia.org/wiki/%E4%BA%BA%E9%A1%9E%E9%99%B0%E8%8E%96">鸡巴</a><a href="https://zh.wikipedia.org/wiki/%E6%96%B9%E6%B3%95_(%E9%9B%BB%E8%85%A6%E7%A7%91%E5%AD%B8)">方法</a>：

```csharp
int num = 1;                                             // 疑似和社团狂欢有关的倍率计算。
if (array[0].IsEntry && array[1].IsEntry &&
    array[0].userCircleDataResult.circleId == array[1].userCircleDataResult.circleId)
    num = 2;

for (int i = 0; i < this._monitors.Length; i++)
{
    UserData userData = array[i];
    int num2 = 0;
    if (!userData.userCircleDataResult.isPlace)
    {
        if (userData.Detail.FirstPlayOnDay) num2 += 40;   // 当日首玩 +40
        decimal num3 = 0m;
        int scoreListCount = Singleton<GamePlayManager>.Instance.GetScoreListCount();
        for (int j = 0; j < scoreListCount; j++)
        {
            GameScoreList gameScore = Singleton<GamePlayManager>.Instance.GetGameScore(i, j);
            if (gameScore != null)
            {
                decimal num4 = gameScore.Achivement;
                if (gameScore.SessionInfo.isUtageCoop) num4 /= 2m;
                if (gameScore.SessionInfo.longMusic) num4 *= 2m;
                num3 += num4;
            }
        }
        int num5 = (int)(num3 * 3m * num / 100m);
        num2 += num5;
    }
    else
    {
        num2 = 1;                                         // 笔者暂且不知道isPlace如何判断的
    }
    userData.AddCirclePoint(num2);                       // 最终成绩 = num2
}
```

公式：

```
PT_i = (FirstPlayOnDay_i ? 40 : 0)
       + (int)( Σ_j Achivement_ij × (isUtageCoop ? 1/2 : 1) × (longMusic ? 2 : 1) × 3 × num / 100 )

num = (两人都 IsEntry 且 circleId 相同) ? 2 : 1
isPlace == true 时直接发 1 分
```

相关<a href="https://zh.wikipedia.org/wiki/%E4%BB%8B%E9%9D%A2_(%E8%B3%87%E8%A8%8A%E7%A7%91%E6%8A%80)#%E7%89%A9%E4%BB%B6%E5%B0%8E%E5%90%91%E8%AA%9E%E8%A8%80%E4%B8%AD%E7%9A%84%E4%BB%8B%E9%9D%A2">接口</a>：

| API 名 | Packet / VO 入口 | 请求 | 响应 |
|---|---|---|---|
| `GetUserCircleDataApi` | PacketGetUserCircleData.cs | `UserCircleDataRequestVO {ulong userId}` | `{circleId, circleName, isPlace, circleClass, lastLoginDate, circlePointRankingList}` |
| `GetUserCirclePointRankingApi` | PacketGetUserCirclePointRanking.cs | `{userId, circleId}` | `{circleId, circleName, aggrDate, lastMonthCircleRank, lastMonthPoint}` |
| `GetUserCirclePointDataApi` | PacketGetUserCirclePointData.cs | `{userId, circleId}` | `{userId, aggrDate, userCirclePointDataList[]}` |
| `GetPlaceCircleDataApi` | PacketGetPlaceCircle.cs | `PlaceCircleRequestVO {placeId = (int)Auth.LocationId}` | `{returnCode, circleId, aggrDate}` |
| `UpsertUserPlaceCircleRegistApi` | PacketUpsertUserPlaceCircleRegist.cs | `{userId, circleId}` | `{returnCode, apiName}` |
| `UpsertUserAllApi` | PacketUpsertUserAll.cs | `userCircleData`、`userCirclePointDataList`、`isNewCirclePointDataList` | `UpsertResponseVO.returnCode` |

> PT其实指的是CirclePoint, btw

# Let's hack it

```python
def set_9999_pt(user_all: dict, aggr_date: str | None = None,
                circle_id: int | None = None, user_name: str | None = None) -> dict:
    rows = user_all.get("userCirclePointDataList") or []

    if aggr_date is None:
        aggr_dates = [r.get("aggrDate", "") for r in rows if r.get("aggrDate")]
        aggr_date = max(aggr_dates) if aggr_dates else None

    target = None
    for r in rows:
        if r.get("aggrDate") == aggr_date:
            target = r
            break

    if target is None:
        if aggr_date is None or circle_id is None:
            raise SystemExit("没有可改的 userCirclePointDataList 行")
        target = {
            "circleId": int(circle_id),
            "userName": user_name or "",
            "aggrDate": aggr_date,
            "point": 0,
            "recordDate": "",
            "rewardGet": False,
        }
        rows = [target]
        user_all["isNewCirclePointDataList"] = "1"
    else:
        rows = [target]
        user_all["isNewCirclePointDataList"] = "0"

    target["point"] = 1337 # set PT here
    target["recordDate"] = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S.0")
    user_all["userCirclePointDataList"] = rows
    return user_all

```


# 结论
现在ai太好用了你知道吗。