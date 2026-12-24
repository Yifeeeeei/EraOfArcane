// 主页主菜单：工具收在一个菜单内，外部服务保留独立链接。
const configs = [
    { name: "开始游戏", action: "play" },
    { name: "卡牌一览", href: "https://yifeeeeei.github.io/ArcaneComposer/" },
    { name: "常用工具", links: [
        { name: "设定集", href: "world/" },
        { name: "游戏规则", href: "htmls/rules.html" },
        { name: "关键词一览", href: "htmls/Keywords.html" },
        { name: "视频教学 ↗", href: "https://www.bilibili.com/video/BV1jKzcYKEFi/" },
        { name: "TTS模组 ↗", href: "https://steamcommunity.com/sharedfiles/filedetails/?id=3155709993" },
    ] },
    { name: "加入我们", action: "community" },
];
