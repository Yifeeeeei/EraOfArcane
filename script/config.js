// 主页主菜单：工具收在一个菜单内，外部服务保留独立链接。
const configs = [
    { name: "开始游戏", en: "Play Now", action: "play" },
    { name: "卡牌一览", en: "Card Gallery", href: "https://yifeeeeei.github.io/ArcaneComposer/" },
    { name: "常用工具", en: "Resources", links: [
        { name: "设定集", en: "World Guide", href: "world/" },
        { name: "游戏规则", en: "Game Rules", href: "htmls/rules.html" },
        { name: "关键词一览", en: "Keyword Glossary", href: "htmls/Keywords.html" },
        { name: "视频教学 ↗", en: "Video Tutorial ↗", href: "https://www.bilibili.com/video/BV1jKzcYKEFi/" },
        { name: "TTS模组 ↗", en: "Tabletop Simulator Mod ↗", href: "https://steamcommunity.com/sharedfiles/filedetails/?id=3155709993" },
    ] },
    { name: "加入我们", en: "Join Us", action: "community" },
];
