// 主页资料。双语字段按英文、中文排列。
// 论文状态可用 accepted / review / submitted，topic 为 topics 中从 0 开始的序号。
// venue 仅填写已录用论文的会议或期刊。
window.profile = {
  "name": [
    "Boyu Zheng",
    "郑博禹"
  ],
  "label": [
    "CASIA · Robot Learning",
    "中科院自动化所 · 机器人学习"
  ],
  "email": "zhengby1026@gmail.com",
  "github": "https://github.com/Bowie1026",
  "openReview": "https://openreview.net/profile?id=~Boyu_Zheng1",
  "wechat": "assets/wechat.jpg",
  "photo": "assets/boyu.webp",
  "photoLocation": [
    "Ergun, Inner Mongolia",
    "内蒙古 · 额尔古纳"
  ],
  "avatarAlt": [
    "Boyu Zheng overlooking a river valley in autumn",
    "郑博禹俯瞰秋日河谷"
  ],
  "fields": [
    "Embodied Intelligence · Data · Robot Learning",
    "具身智能 · 数据 · 机器人学习"
  ],
  "bio": [
    "I am a master’s student in computer science at the [Institute of Automation, Chinese Academy of Sciences](https://ia.cas.cn/) (CASIA). As an undergraduate, I worked closely with [Prof. Ruigang Yang](https://gift.sjtu.edu.cn/en/faculty/40840).",
    "我目前在[中国科学院自动化研究所](https://ia.cas.cn/)（CASIA）攻读计算机科学硕士学位。本科期间，我曾与[杨睿刚教授](https://gift.sjtu.edu.cn/faculty/40839)密切合作。"
  ],
  "vision": [
    "My vision is to understand how intelligence emerges from data and to build robots that can operate autonomously in the open world.",
    "我的愿景是理解智能如何从数据中涌现，并构建能够在开放世界中自主运行的机器人。"
  ],
  "news": [
    [
      "2026/09",
      "[ProxiDex](#proxidex) was accepted to **CoRL 2026** — the [arXiv preprint](https://arxiv.org/abs/2609.16586) and [project page](https://proxidex.github.io/) are now live.",
      "[ProxiDex](#proxidex) 已被 **CoRL 2026** 录用，[arXiv 预印本](https://arxiv.org/abs/2609.16586)与[项目主页](https://proxidex.github.io/)现已上线。",
      [
        "Acceptance",
        "论文录用"
      ]
    ]
  ],
  "topics": [
    [
      "Data Generation & Representation",
      "数据生成与表征"
    ],
    [
      "Data Curation & Evaluation",
      "数据筛选与评测"
    ],
    [
      "Robot Learning",
      "机器人学习"
    ]
  ],
  "papers": [
    {
      "slug": "proxidex",
      "topic": 0,
      "venue": "CoRL 2026",
      "status": "accepted",
      "title": "ProxiDex: Learning Dynamics-Guided Proximity Policy for Dexterous Manipulation",
      "cn": "面向灵巧操作的动力学引导接近策略学习",
      "authors": "Yushan Bai*, Boyu Zheng*, Zhiyang Mao, Hongzheng Sun, Yuchuang Tong, En Li, Zhengtao Zhang",
      "phases": [
        ["Approach", "Contact", "Lift", "Set down", "Release"],
        ["接近", "接触", "提起", "放下", "释放"]
      ],
      "paper": "https://arxiv.org/abs/2609.16586",
      "project": "https://proxidex.github.io/",
      "bib": {
        "type": "inproceedings",
        "key": "bai2026proxidex",
        "booktitle": "Proceedings of the Conference on Robot Learning (CoRL)",
        "year": "2026",
        "eprint": "2609.16586",
        "primaryClass": "cs.RO"
      }
    },
    {
      "slug": "bridgetac",
      "topic": 0,
      "status": "review",
      "title": "BridgeTac: Reconstructive Latent Bridging for Tactile Representations Learning from Scaling Egocentric Data",
      "cn": "基于重建式潜空间桥接，从大规模第一视角数据中学习触觉表征",
      "authors": "Haoyun Li*, Boyu Zheng*, Songling Liu, Yunhao Ji, Chaojun Ni, Yushan Bai, Xingang Wang, Zheng Zhu",
      "phases": [
        ["Observe", "Bridge", "Reconstruct", "Release"],
        ["观测", "桥接", "重建", "释放"]
      ]
    },
    {
      "slug": "egodreamer",
      "topic": 0,
      "status": "review",
      "title": "EgoDreamer: Learning Scalable Vision Language Action Policies from Human Demonstrations",
      "cn": "从人类示范中学习可扩展的视觉-语言-动作策略",
      "authors": "Haoyun Li*, Ivan Zhang*, Boyu Zheng*, Songling Liu, Runqi Ouyang, Xiaofeng Wang, Zhiqin Yang, Zhentao Zhang, Boyuan Wang, Chaojun Ni, Wenkang Qin, Xinze Chen, Wei Xue, Yike Guo, Yun Ye, Guan Huang, Zhenbo Song, Xingang Wang, Zheng Zhu",
      "phases": [
        ["Watch", "Learn", "Act", "Replay"],
        ["观察示范", "策略学习", "机器人执行", "轨迹回放"]
      ]
    },
    {
      "slug": "neuralvitac",
      "topic": 0,
      "status": "review",
      "title": "NeuralViTac: Scalable Visuotactile Simulation through Calibrated Physics Distillation",
      "cn": "基于校准物理蒸馏的可扩展视触觉仿真",
      "authors": "Haoran Lu, Songling Liu, Yu Xiao, Mutian Shen, Boyu Zheng, Yiyun Deng, Masayoshi Tomizuka, Ruihai Wu, Wei Zhan",
      "phases": [
        ["Press", "Calibrate", "Simulate"],
        ["按压接触", "物理校准", "视触觉仿真"]
      ]
    },
    {
      "slug": "playwam",
      "topic": 1,
      "status": "review",
      "title": "PlayWAM: Learning Dynamics and Value in World Action Models through Controlled Counterfactual Play",
      "cn": "通过可控反事实交互学习世界动作模型中的动力学与价值",
      "authors": "Songling Liu*, Haoran Lu*, Boyu Zheng*, Yu Xiao, Zihao Liu, Ruiqi Huang, Yue Chen, Haoyun Li, Yuchuang Tong, Zhengtao Zhang, Xingang Wang",
      "phases": [
        ["Start", "Branch", "Value", "Reset"],
        ["起始状态", "反事实分支", "价值评估", "状态重置"]
      ]
    },
    {
      "slug": "robopharos",
      "topic": 1,
      "status": "review",
      "title": "RoboPharos: A Unified Affordance-Guided Infrastructure for Agent-Policy Collaboration",
      "cn": "可供性引导的智能体-策略协作统一基础设施",
      "authors": "Yunhao Ji*, Boyu Zheng*†, Songling Liu*, Yongkang Zhang, Haoyun Li, Yushan Bai, Chaojun Ni, Peiran Lu, Yuchuang Tong, Xingang Wang, Mingcai Zhou, Ruihai Wu, Zhengtao Zhang",
      "phases": [
        ["Approach", "Check intent", "Retry", "Transfer"],
        ["接近目标", "意图校验", "策略重试", "转移放置"]
      ]
    },
    {
      "slug": "magicdojo",
      "topic": 1,
      "status": "review",
      "title": "MagicDojo: Is Robot Generalization Limited by Data or Learning Methods?",
      "cn": "限制机器人泛化能力的是数据还是学习方法？",
      "authors": "Haoran Lu, Songling Liu, Yihao Tao, Yanxin Peng, Yu Xiao, Mutian Shen, Yiqi Lyu, Chensheng Peng, Chaojun Ni, Boyu Zheng, Ruihai Wu, Masayoshi Tomizuka, Wei Zhan",
      "phases": [
        ["Baseline", "Quantity", "Coverage", "Transfer"],
        ["基线数据", "数据规模", "分布覆盖", "泛化迁移"]
      ]
    },
    {
      "slug": "configrasp",
      "topic": 1,
      "status": "review",
      "title": "ConFiGrasp: From Contact Regions to Grasp-Conditioned Visuomotor Policies for Dexterous Grasping",
      "cn": "面向灵巧抓取：从接触区域到以抓取为条件的视觉运动策略",
      "authors": "Hongzheng Sun, Yushan Bai, Fangcheng Jin, Boyu Zheng, Zhengtao Zhang, En Li",
      "phases": [
        ["Regions", "Condition", "Grasp", "Reset"],
        ["接触区域", "条件引导", "灵巧抓取", "状态重置"]
      ]
    },
    {
      "slug": "sparseweave",
      "topic": 2,
      "status": "review",
      "title": "SparseWeave: Dual-Timescale, Mixed-Granularity Sparse Attention for Autoregressive World-Action Models in Long-Horizon Control",
      "cn": "长时程控制中自回归世界动作模型的双时间尺度、混合粒度稀疏注意力",
      "authors": "Boyu Zheng*, Yushan Bai*, Yunhao Ji, Songling Liu, Haoyun Li, Hongzheng Sun, Fangcheng Jin, Jianwei Li, Yuchuang Tong, Mingcai Zhou, Zhengtao Zhang",
      "phases": [
        ["Block routing", "Token routing", "Joint routing", "Replan"],
        ["块级路由", "Token 路由", "联合路由", "重规划"]
      ]
    },
    {
      "slug": "dynaweave",
      "topic": 2,
      "status": "review",
      "title": "DynaWeave: Weaving Perception, Motion, and Interaction for Mobile Deformable Manipulation",
      "cn": "面向可变形物体移动操作的感知、运动与交互融合",
      "authors": "Hangting Liu, Haoran Lu, Songling Liu, Yue Zhang, Boyu Zheng, Zeyi Li, Chen Xie, Ruihai Wu",
      "phases": [
        ["Direct gaze", "Move", "Fixed view", "Return"],
        ["主动注视", "移动操作", "固定视角", "返回原位"]
      ]
    },
    {
      "slug": "mage",
      "topic": 2,
      "status": "review",
      "title": "MAGE: Motion-Aware Geometry Embedding for Humanoid Motion Tracking",
      "cn": "面向人形机器人运动跟踪的运动感知几何嵌入",
      "authors": "Fangcheng Jin, Yuqi Wang, Boyu Wang, Guodong Yang, Tianbo Yang, Zhiyang Mao, Hongzheng Sun, Boyu Zheng, Zhengtao Zhang, En Li",
      "phases": [
        ["Pair motions", "Weight pairs", "Align", "Deploy"],
        ["动作配对", "配对加权", "潜空间对齐", "策略部署"]
      ]
    }
  ]
};
