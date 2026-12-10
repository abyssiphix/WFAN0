/* WFAN0 共享数据源 / Shared report data. 普通脚本，可直接在 file:// 下运行。
 * 只修改本文件即可更新中/英文全部视频、结果、状态与消融图表。
 * 1. 真机三任务统一在 realRobot.tasks[]：wfan / pi05 分别填 videoSrc、poster、
 *    successRate、stageProgress 和 summary（中英文）。路径相对 site/，例如
 *    "assets/media/real_five_bowls_wfan.mp4"。百分比填 0–100 数字；null 表示待核验，
 *    不要用 0 代替缺失值；0 是已核验的真实零值。episodes 为每模型评测回合数。
 *    填入已核验指标后自动画图；整项完成核验再把任务 status 改为 verified。
 *    chapters: [{time:秒数,label:{zh:"阶段名称",en:"Stage name"}}]，用于两个视频共用的
 *    对齐时间轴；剪辑应使用相同起点，不能将复查点当作测得的首次完成时刻。
 *    可补 fps / audio；只有已知帧率才启用逐帧。各栏独立显示素材待导出/加载失败。
 *    videos[] 保留已有仿真预见素材及历史槽位；历史空槽位已禁用，勿在两处重复填写真机数据。
 * 2. 实验：ablations[].lines[]，status 只用 verified / running / planned。
 *    未完成时 metrics:null；verified 只用于已完成且有真实记录的指标。
 *    柱状图 metrics 格式（value 必须替换为真实数值，不能填猜测）：
 *    { type:"bar", unit:"%", higher_better:true, source:"实际运行标识",
 *      values:[{variant:"full",value:真实数值},{variant:"aux_only",value:真实数值}] }
 *    折线图格式：{ type:"line", unit:"ms", x_label:{zh:"积分步数",en:"Flow steps"},
 *      source:"实际运行标识", series:[{variant:"cached",points:[{x:1,y:真实数值},...]}] }
 *    可另填 metrics.notes / p50_ms / p95_ms / peak_vram_gb / max_action_error。
 *    planning_hz 为规划吞吐，measured_control_hz 为实际控制频率，不能混用。
 *    状态 verified + 有效数值才画图；null、缺项与未完成实验不会画成 0。
 * 3. 核心前三组 384 tokens；π0.5 是外部基线，tokens:null (= 不适用)。
 * 4. 网页“导出数据”始终从当前对象生成 JSON，无 fetch、无服务器依赖。
 *    同步磁盘 results.json：在 WFAN0/ 执行 node tools/sync-report-data.mjs。
 *    这只是归档同步，不是构建步骤，网页不依赖它。
 * 5. 章节秒数是人工审阅点，不是测得的阶段首次完成时刻。
 */
window.WFAN_REPORT_DATA = {
  "project": "WFAN0",
  "status": "local technical report",
  "evidence_scope": "Archived aggregate counts checked for arithmetic consistency. No independent benchmark rerun. No matched-baseline or speedup claim.",
  "libero": {
    "checkpoint_scope": "one checkpoint across four suites",
    "tasks": 40,
    "episodes_per_task": 50,
    "successes": 1943,
    "episodes": 2000,
    "success_percent": 97.15,
    "chunk_length": 32,
    "execute_steps": 10,
    "lineage_note": "The reported 3000-step continuation aggregate is not fully bound to the supplied earlier 1000-step-stage configuration.",
    "suites": [
      {
        "unit": "libero_spatial",
        "successes": 491,
        "episodes": 500,
        "success_percent": 98.2,
        "aggregate_file": "paired_3000.json",
        "aggregate_sha256": "ce528d6a6451030790d7aa8a6ce995f6a12ef29ea0b558ed8764e188300552b9",
        "label": {
          "zh": "空间",
          "en": "Spatial"
        }
      },
      {
        "unit": "libero_object",
        "successes": 498,
        "episodes": 500,
        "success_percent": 99.6,
        "aggregate_file": "paired_3000.json",
        "aggregate_sha256": "ce528d6a6451030790d7aa8a6ce995f6a12ef29ea0b558ed8764e188300552b9",
        "label": {
          "zh": "物体",
          "en": "Object"
        }
      },
      {
        "unit": "libero_goal",
        "successes": 487,
        "episodes": 500,
        "success_percent": 97.4,
        "aggregate_file": "paired_3000.json",
        "aggregate_sha256": "ce528d6a6451030790d7aa8a6ce995f6a12ef29ea0b558ed8764e188300552b9",
        "label": {
          "zh": "目标",
          "en": "Goal"
        }
      },
      {
        "unit": "libero_10",
        "successes": 467,
        "episodes": 500,
        "success_percent": 93.4,
        "aggregate_file": "paired_3000.json",
        "aggregate_sha256": "ce528d6a6451030790d7aa8a6ce995f6a12ef29ea0b558ed8764e188300552b9",
        "label": {
          "zh": "长序列",
          "en": "Long"
        }
      }
    ],
    "status": "verified"
  },
  "robospa": {
    "checkpoint_scope": "separate adapted weights per task family",
    "training_demos_per_task_family": {
      "L3": 50,
      "L5": 50
    },
    "default_training_steps": 10000,
    "default_chunk_length": 32,
    "default_execute_steps": 10,
    "episode_caps": {
      "Place_Bottle_Cup": {
        "L3": 1200,
        "L5": 1600
      },
      "Click_Bell_Open_Microwave_Place_Object": {
        "L3": 1200,
        "L5": 1600
      },
      "Place_Burger_Fries_Click_Bell": {
        "L3": 600,
        "L5": 1000
      },
      "Click_Objects_Order": {
        "L3": 600,
        "L5": 1000
      }
    },
    "bowls_exception": "20000 training steps; L3 executes 32 actions; L5 executes 10 actions and uses a 600-step cap. Not a matched L3/L5 comparison.",
    "results": [
      {
        "unit": "Place_Bottle_Cup_3",
        "successes": 96,
        "episodes": 100,
        "success_percent": 96,
        "aggregate_file": "Place_Bottle_Cup_10000.json",
        "aggregate_sha256": "acf39ebc402a452de27e2b4421e4bcec083614f373bd316ee33128094d7c7a5a"
      },
      {
        "unit": "Place_Bottle_Cup_5",
        "successes": 56,
        "episodes": 100,
        "success_percent": 56,
        "aggregate_file": "Place_Bottle_Cup_10000.json",
        "aggregate_sha256": "acf39ebc402a452de27e2b4421e4bcec083614f373bd316ee33128094d7c7a5a"
      },
      {
        "unit": "Click_Bell_Open_Microwave_Place_Object_3",
        "successes": 56,
        "episodes": 100,
        "success_percent": 56,
        "aggregate_file": "Click_Bell_Open_Microwave_Place_Object_10000.json",
        "aggregate_sha256": "eca9eec42a1ea46520eaa0c4f6092004eaaae299aefb56b5658068a87c8763a2"
      },
      {
        "unit": "Click_Bell_Open_Microwave_Place_Object_5",
        "successes": 20,
        "episodes": 100,
        "success_percent": 20,
        "aggregate_file": "Click_Bell_Open_Microwave_Place_Object_10000.json",
        "aggregate_sha256": "eca9eec42a1ea46520eaa0c4f6092004eaaae299aefb56b5658068a87c8763a2"
      },
      {
        "unit": "Place_Burger_Fries_Click_Bell_3",
        "successes": 77,
        "episodes": 100,
        "success_percent": 77,
        "aggregate_file": "Place_Burger_Fries_Click_Bell_10000.json",
        "aggregate_sha256": "c47663cc5a64cb3e9088682d195edb2b1daa010ab18665e227f92df06141a993"
      },
      {
        "unit": "Place_Burger_Fries_Click_Bell_5",
        "successes": 35,
        "episodes": 100,
        "success_percent": 35,
        "aggregate_file": "Place_Burger_Fries_Click_Bell_10000.json",
        "aggregate_sha256": "c47663cc5a64cb3e9088682d195edb2b1daa010ab18665e227f92df06141a993"
      },
      {
        "unit": "Click_Objects_Order_3",
        "successes": 28,
        "episodes": 100,
        "success_percent": 28,
        "aggregate_file": "Click_Objects_Order_10000.json",
        "aggregate_sha256": "328d078d22be8e3c4635875c181aa9ae20ffc73a60adf566df4d73343c723e7c"
      },
      {
        "unit": "Click_Objects_Order_5",
        "successes": 1,
        "episodes": 100,
        "success_percent": 1,
        "aggregate_file": "Click_Objects_Order_10000.json",
        "aggregate_sha256": "328d078d22be8e3c4635875c181aa9ae20ffc73a60adf566df4d73343c723e7c"
      },
      {
        "unit": "Place_Bowls_Plates_3",
        "successes": 62,
        "episodes": 100,
        "execute_steps": 32,
        "success_percent": 62,
        "aggregate_file": "bowls_20k_exec32.json",
        "aggregate_sha256": "bb34f19751a4ba38ea5affa1b9b1f297ef5adebae5f913c8f162269af44a82f2"
      },
      {
        "unit": "Place_Bowls_Plates_5",
        "successes": 27,
        "episodes": 100,
        "execute_steps": 10,
        "episode_max_steps": 600,
        "success_percent": 27,
        "aggregate_file": "bowls_20k_exec10_cap600.json",
        "aggregate_sha256": "efc852318a21c2fa85df8a482a0c2f6e62b75dd77ced67e14ca90f87a5837d46"
      }
    ],
    "status": "verified",
    "families": [
      {
        "id": "Place_Bottle_Cup",
        "label": {
          "zh": "瓶与杯",
          "en": "Bottle & cup"
        },
        "units": [
          "Place_Bottle_Cup_3",
          "Place_Bottle_Cup_5"
        ],
        "exception": false
      },
      {
        "id": "Place_Burger_Fries_Click_Bell",
        "label": {
          "zh": "汉堡 · 薯条 · 按铃",
          "en": "Burger · fries · bell"
        },
        "units": [
          "Place_Burger_Fries_Click_Bell_3",
          "Place_Burger_Fries_Click_Bell_5"
        ],
        "exception": false
      },
      {
        "id": "Place_Bowls_Plates",
        "label": {
          "zh": "五碗摆放",
          "en": "Bowls & plates"
        },
        "units": [
          "Place_Bowls_Plates_3",
          "Place_Bowls_Plates_5"
        ],
        "exception": true
      },
      {
        "id": "Click_Bell_Open_Microwave_Place_Object",
        "label": {
          "zh": "铃 · 微波炉 · 放物",
          "en": "Bell · microwave · object"
        },
        "units": [
          "Click_Bell_Open_Microwave_Place_Object_3",
          "Click_Bell_Open_Microwave_Place_Object_5"
        ],
        "exception": false
      },
      {
        "id": "Click_Objects_Order",
        "label": {
          "zh": "顺序点击",
          "en": "Ordered clicking"
        },
        "units": [
          "Click_Objects_Order_3",
          "Click_Objects_Order_5"
        ],
        "exception": false
      }
    ]
  },
  "video": {
    "file": "assets/media/wfan0-five-bowl-stacking.mp4",
    "setting": "RoboSPA L5 simulation",
    "task": "five-bowl stacking",
    "autonomy": "Project owner identifies this as WFAN0 autonomous execution.",
    "duration_seconds": 26.87,
    "width": 1920,
    "height": 1080,
    "fps": 15,
    "audio": false,
    "editing": "Lossless remux for fast start; no crop, re-encoding, or playback-speed change by this website.",
    "metadata_pending": [
      "checkpoint",
      "episode/seed",
      "original playback-speed factor",
      "overlay-generation configuration"
    ],
    "scope": "One selected rollout; not an independent verification of aggregate success rates."
  },
  "schema_version": 2,
  "updated": "2026-12-10",
  "research_status": {
    "real_robot": "running",
    "hardware": "8 × RTX 4090",
    "confirmed_by": "project owner",
    "confirmed_on": "2026-12-09",
    "scope": {
      "zh": "已确认真机实验启动；未提供完成结果。",
      "en": "Real-robot experiments confirmed running; completed results have not been supplied."
    }
  },
  "model": {
    "horizons": [
      0.4,
      0.8,
      1.6
    ],
    "grids": [
      8,
      8,
      16
    ],
    "tokens": [
      64,
      64,
      256
    ],
    "chunk": 32,
    "execute": 10,
    "flow_steps": 10,
    "command_dt": 0.05,
    "container_dim": 32,
    "embodiments": 9,
    "expert_layers": 18,
    "expert_width": 1024,
    "expert_heads": 8
  },
  "videos": [
    {
      "id": "real_five_bowls",
      "enabled": false,
      "preferred": false,
      "status": "running",
      "src": null,
      "poster": null,
      "fps": null,
      "audio": null,
      "title": {
        "zh": "真机实测 · 双臂五碗连续叠放",
        "en": "Real-world · dual-arm five-bowl stacking"
      },
      "short": {
        "zh": "SO-101 真机",
        "en": "SO-101 real world"
      },
      "setting": {
        "zh": "双臂 SO-101 · 12-DoF",
        "en": "Dual-arm SO-101 · 12-DoF"
      },
      "caption": {
        "zh": "真机实验已启动。实测视频导出后将在这里展示。",
        "en": "Real-robot experiments are running. The recorded rollout will appear here when available."
      },
      "placeholder": {
        "zh": "实机实验进行中",
        "en": "Real-robot experiments in progress"
      },
      "autonomous": null,
      "chunk": 32,
      "execute": 10,
      "protocol_verified": false,
      "source_speed": null,
      "chapters": [],
      "protocol_note": {
        "zh": "双臂 SO-101 真机研究线已启动。发布素材时需绑定回合标识、权重、动作前缀、原始倍速与自主执行范围。",
        "en": "The dual-arm SO-101 study is running. Released media should identify the episode, checkpoint, executed prefix, source speed, and scope of autonomy."
      }
    },
    {
      "id": "latent_five_bowls",
      "enabled": true,
      "preferred": false,
      "status": "verified",
      "src": "assets/media/wfan0-five-bowl-stacking.mp4",
      "poster": "assets/media/five-bowl-poster.jpg",
      "fps": 15,
      "audio": false,
      "title": {
        "zh": "潜空间预见 · 五碗叠放与 +0.8s 特征叠加",
        "en": "Latent foresight · five-bowl stacking with +0.8s feature overlays"
      },
      "short": {
        "zh": "仿真 · 潜空间预见",
        "en": "Sim · Latent Foresight"
      },
      "setting": {
        "zh": "RoboSPA L5 · 仿真自主执行",
        "en": "RoboSPA L5 · autonomous simulation"
      },
      "caption": {
        "zh": "同一回合的执行、预测特征变化与目标/机械臂展示层。",
        "en": "Execution, predicted feature change, and target/arm display overlays from the same episode."
      },
      "autonomous": true,
      "chunk": 32,
      "execute": 10,
      "protocol_verified": false,
      "source_speed": null,
      "chapters": [
        {
          "time": 0,
          "label": {
            "zh": "开始",
            "en": "Start"
          }
        },
        {
          "time": 10.7,
          "label": {
            "zh": "已叠 1 / 5",
            "en": "1 / 5 stacked"
          }
        },
        {
          "time": 13.5,
          "label": {
            "zh": "已叠 2 / 5",
            "en": "2 / 5 stacked"
          }
        },
        {
          "time": 16.1,
          "label": {
            "zh": "已叠 3 / 5",
            "en": "3 / 5 stacked"
          }
        },
        {
          "time": 21.5,
          "label": {
            "zh": "已叠 4 / 5",
            "en": "4 / 5 stacked"
          }
        },
        {
          "time": 26.1,
          "label": {
            "zh": "已叠 5 / 5",
            "en": "5 / 5 stacked"
          }
        }
      ],
      "chapter_note": {
        "zh": "人工查看视频确认的复查点；不代表阶段首次完成的精确时刻。",
        "en": "Manually inspected review points, not exact first-completion timestamps."
      },
      "protocol_note": {
        "zh": "所示仿真视频由负责人确认为自主执行。视频文件未裁剪或重编码；播放器可选择 1× / 2× / 4×。原始素材倍速、检查点与回合标识尚待补齐。H32 / EXEC10 是策略默认配置，尚未与该视频的准确权重绑定。章节为人工复查点，不代表阶段精确首次完成时刻。",
        "en": "The owner identifies the simulation clip as autonomous execution. The video file is neither cropped nor re-encoded; the player offers 1× / 2× / 4× speed. Original source speed, checkpoint, and episode identity remain unrecorded. H32 / EXEC10 is the policy default, not an exact checkpoint binding. Chapters are inspected review points, not exact first-completion times."
      }
    },
    {
      "id": "long_horizon",
      "enabled": false,
      "preferred": false,
      "status": "planned",
      "src": null,
      "poster": null,
      "fps": null,
      "audio": null,
      "title": {
        "zh": "多阶段长程操作",
        "en": "Multi-stage long-horizon manipulation"
      },
      "short": {
        "zh": "多阶段长程操作",
        "en": "Long-horizon manipulation"
      },
      "setting": {
        "zh": "待补执行视频",
        "en": "Rollout pending"
      },
      "caption": {
        "zh": "为带检查点与回合标识的连续执行视频保留。",
        "en": "Reserved for a continuous rollout with checkpoint and episode identifiers."
      },
      "placeholder": {
        "zh": "等待执行视频",
        "en": "Awaiting rollout"
      },
      "autonomous": null,
      "source_speed": null,
      "chapters": []
    },
    {
      "id": "return_boundary",
      "enabled": false,
      "preferred": false,
      "status": "planned",
      "src": null,
      "poster": null,
      "fps": null,
      "audio": null,
      "title": {
        "zh": "物理归位边界回放 · <4 cm",
        "en": "Return-to-origin boundary · <4 cm"
      },
      "short": {
        "zh": "归位边界回放",
        "en": "Return boundary replay"
      },
      "setting": {
        "zh": "物理判据诊断",
        "en": "Physical-criterion diagnostics"
      },
      "caption": {
        "zh": "展示位置、接触与释放判据的逐帧回放槽位。",
        "en": "Frame-review slot for position, contact, and release criteria."
      },
      "placeholder": {
        "zh": "等待边界案例",
        "en": "Awaiting boundary case"
      },
      "autonomous": null,
      "source_speed": null,
      "chapters": []
    }
  ],
  "diagnostics": {
    "stage_survival": {
      "status": "verified",
      "task": "Click_Objects_Order_5",
      "counts": [
        93,
        39,
        22,
        3,
        1
      ],
      "episodes": 100,
      "scope": {
        "zh": "同一批 100 回合的累计阶段完成数。",
        "en": "Cumulative stage completions from the same 100 episodes."
      }
    },
    "return_criterion": {
      "status": "verified",
      "xy_cm_strict": 4,
      "z_mm_strict": 5,
      "tray_contact_allowed": false,
      "must_release": true,
      "prior_placement_and_bell": true,
      "source": "Place_Burger_Fries_Click_Bell_5.py",
      "scope": {
        "zh": "源码判据示意，非实测轨迹。",
        "en": "Source-level criterion illustration, not a measured trajectory."
      }
    }
  },
  "ablations": [
    {
      "id": "core",
      "label": {
        "zh": "核心因果",
        "en": "Core foresight"
      },
      "priority": "P0",
      "title": {
        "zh": "未来信息，还是额外监督？",
        "en": "Future information, or extra supervision?"
      },
      "description": {
        "zh": "分离预测特征、世界模型辅助监督与基础策略三种影响。 真机覆盖五碗叠放、桌面清理与快餐店配餐三任务。",
        "en": "Separate predicted features, world-model auxiliary supervision, and the base policy. Real-robot studies cover Five-Bowl Stacking, Tabletop Cleanup, and Fast-Food Meal Assembly."
      },
      "status": "running",
      "controlled": {
        "zh": "前三组匹配初始化、样本、训练步数、H 与动作专家；π0.5 作为数据/预算匹配的外部基线，架构不相同。",
        "en": "Match initialization, samples, steps, H, and the expert for the first three variants. π0.5 is a data/budget-matched external baseline with a different architecture."
      },
      "caution": {
        "zh": "前三组均保留 384 个 D token；Matched π0.5 的 D-token 数为不适用，不能把它当作同架构消融。",
        "en": "The first three retain 384 D tokens. D-token count is not applicable to Matched π0.5; it is not a same-architecture ablation."
      },
      "variants": [
        {
          "id": "full",
          "label": {
            "zh": "WFAN Full",
            "en": "WFAN Full"
          },
          "tensor": "[C, Pτ, Pτ − C]",
          "tokens": 384,
          "world_supervision": true,
          "control": {
            "zh": "完整预测读取",
            "en": "Full future readout"
          }
        },
        {
          "id": "aux_only",
          "label": {
            "zh": "仅辅助损失",
            "en": "Aux-Loss Only"
          },
          "tensor": "[C, C, 0]",
          "tokens": 384,
          "world_supervision": true,
          "control": "future_read=current_only"
        },
        {
          "id": "current_dino",
          "label": {
            "zh": "仅当前 DINO",
            "en": "Current DINO Only"
          },
          "tensor": "[C, C, 0]",
          "tokens": 384,
          "world_supervision": false,
          "control": "λdyn = λz = 0"
        },
        {
          "id": "pi05",
          "label": {
            "zh": "匹配 π0.5 基线",
            "en": "Matched π0.5"
          },
          "tensor": "Native π0.5",
          "tokens": null,
          "world_supervision": false,
          "control": {
            "zh": "匹配数据与训练预算",
            "en": "Match data and training budget"
          }
        }
      ],
      "lines": [
        {
          "id": "simulation",
          "label": {
            "zh": "RoboSPA · 瓶杯",
            "en": "RoboSPA · bottle/cup"
          },
          "status": "planned",
          "hardware": null,
          "metrics": null
        },
        {
          "id": "real_so101",
          "label": {
            "zh": "SO-101 · 五碗 / 清理 / 配餐",
            "en": "SO-101 · Bowls / Cleanup / Meals"
          },
          "status": "running",
          "hardware": "8 × RTX 4090",
          "metrics": null,
          "tasks": [
            "five_bowls",
            "desk_cleanup",
            "fast_food"
          ],
          "description": {
            "zh": "真机三任务套件：五碗叠放、桌面清理、快餐店配餐。逐任务匹配示范与预算，实测指标待核验。",
            "en": "Real-robot suite: Five-Bowl Stacking, Tabletop Cleanup, and Fast-Food Meal Assembly. Match demonstrations and budget per task; measurements await verification."
          }
        }
      ]
    },
    {
      "id": "temporal",
      "label": {
        "zh": "时间与表征",
        "en": "Time & representation"
      },
      "priority": "P1",
      "title": {
        "zh": "把时间结构拆开验证。",
        "en": "Disentangle the temporal interface."
      },
      "description": {
        "zh": "多时间尺度、显式差分、逐动作门控与空间 token 预算分别控制。",
        "en": "Control future horizons, explicit residuals, action-time gating, and spatial token budget separately."
      },
      "status": "planned",
      "controlled": {
        "zh": "共享数据、初始化、优化器与训练步数。单终点组保留真实来源时间编码；辅助预测损失保持一致。",
        "en": "Share data, initialization, optimizer, and training steps. The single-endpoint control uses its actual source-time encoding and the same auxiliary prediction losses."
      },
      "caution": {
        "zh": "384 vs 768 会改变 token 预算，属于计算/空间分辨率对照，不是纯时间尺度消融。",
        "en": "384 vs 768 changes the token budget: it is a compute/spatial-resolution study, not a pure horizon ablation."
      },
      "variants": [
        {
          "id": "multi",
          "label": {
            "zh": "三时刻 · 非对称网格",
            "en": "Three horizons · asymmetric grid"
          },
          "tensor": "τ = [0.4, 0.8, 1.6] s",
          "tokens": 384,
          "world_supervision": true,
          "control": "64 + 64 + 256"
        },
        {
          "id": "endpoint",
          "label": {
            "zh": "单终点 · 等容量",
            "en": "Single endpoint · matched tokens"
          },
          "tensor": "τ = [1.6, 1.6, 1.6] s",
          "tokens": 384,
          "world_supervision": true,
          "control": "64 + 64 + 256"
        },
        {
          "id": "no_residual",
          "label": {
            "zh": "去显式差分",
            "en": "No explicit residual"
          },
          "tensor": "[C, Pτ, 0]",
          "tokens": 384,
          "world_supervision": true,
          "control": {
            "zh": "相同输入通道",
            "en": "Same input width"
          }
        },
        {
          "id": "no_goal",
          "label": {
            "zh": "关闭时间目标门控",
            "en": "Goal modulation off"
          },
          "tensor": "goal_modulation=false",
          "tokens": 384,
          "world_supervision": true,
          "control": {
            "zh": "保留读取器结构",
            "en": "Retain reader structure"
          }
        },
        {
          "id": "dense",
          "label": {
            "zh": "三时刻 · 全分辨率",
            "en": "Three horizons · full grid"
          },
          "tensor": "16×16 × 3",
          "tokens": 768,
          "world_supervision": true,
          "control": "256 + 256 + 256"
        }
      ],
      "lines": [
        {
          "id": "matched_training",
          "label": {
            "zh": "匹配训练消融",
            "en": "Matched-training ablations"
          },
          "status": "planned",
          "hardware": null,
          "metrics": null
        }
      ]
    },
    {
      "id": "probes",
      "label": {
        "zh": "屏蔽与数据规模",
        "en": "Probes & data scale"
      },
      "priority": "DIAGNOSTICS",
      "title": {
        "zh": "同一权重下的敏感性。",
        "en": "Sensitivity under the same weights."
      },
      "description": {
        "zh": "推理屏蔽用于诊断依赖关系；独立的数据规模对照检验示范数量。 真机覆盖五碗叠放、桌面清理与快餐店配餐三任务。",
        "en": "Inference interventions diagnose dependencies; a separate scaling study tests demonstration count. Real-robot studies cover Five-Bowl Stacking, Tabletop Cleanup, and Fast-Food Meal Assembly."
      },
      "status": "running",
      "controlled": {
        "zh": "屏蔽实验固定同一检查点、留出窗口、有效轴/时间掩码与动作噪声。规模实验固定其余训练/评测协议。",
        "en": "Probes share checkpoint, held-out windows, valid-axis/time masks, and action noise. Scaling holds the remaining training/evaluation protocol fixed."
      },
      "caution": {
        "zh": "D 流含当前特征。置零 D 或推理时抹除未来会引入分布变化，不能替代匹配重训的因果证据。80/120 是计划示范预算。",
        "en": "D includes current features. Zeroing D or removing futures at inference shifts the input distribution; neither replaces matched retraining. 80/120 are planned demonstration budgets."
      },
      "variants": [
        {
          "id": "normal",
          "label": {
            "zh": "正常预测",
            "en": "Normal prediction"
          },
          "tensor": "[C, Pτ, Pτ−C]",
          "tokens": 384,
          "world_supervision": true,
          "control": {
            "zh": "同一权重",
            "en": "Same weights"
          }
        },
        {
          "id": "erase_future",
          "label": {
            "zh": "抹除未来变化",
            "en": "Erase future change"
          },
          "tensor": "[C, C, 0]",
          "tokens": 384,
          "world_supervision": true,
          "control": {
            "zh": "仅推理干预",
            "en": "Inference-only intervention"
          }
        },
        {
          "id": "zero_d",
          "label": {
            "zh": "D 流置零",
            "en": "Zero D"
          },
          "tensor": "D = 0",
          "tokens": 384,
          "world_supervision": true,
          "control": {
            "zh": "当前特征也被移除",
            "en": "Also removes current features"
          }
        },
        {
          "id": "mask_04",
          "label": {
            "zh": "屏蔽 0.4s",
            "en": "Mask 0.4s"
          },
          "tensor": "mask(D0.4)",
          "tokens": 384,
          "world_supervision": true,
          "control": {
            "zh": "记录掩码语义",
            "en": "Declare masking semantics"
          }
        },
        {
          "id": "mask_08",
          "label": {
            "zh": "屏蔽 0.8s",
            "en": "Mask 0.8s"
          },
          "tensor": "mask(D0.8)",
          "tokens": 384,
          "world_supervision": true,
          "control": {
            "zh": "记录掩码语义",
            "en": "Declare masking semantics"
          }
        },
        {
          "id": "mask_16",
          "label": {
            "zh": "屏蔽 1.6s",
            "en": "Mask 1.6s"
          },
          "tensor": "mask(D1.6)",
          "tokens": 384,
          "world_supervision": true,
          "control": {
            "zh": "记录掩码语义",
            "en": "Declare masking semantics"
          }
        }
      ],
      "lines": [
        {
          "id": "flow_error",
          "label": {
            "zh": "留出集 Flow 重建误差",
            "en": "Held-out flow reconstruction"
          },
          "status": "planned",
          "hardware": null,
          "metrics": null
        },
        {
          "id": "real_scaling",
          "label": {
            "zh": "三任务套件 · 80 / 120 示范",
            "en": "Three-task suite · 80 / 120 demos"
          },
          "status": "running",
          "hardware": "8 × RTX 4090",
          "metrics": null,
          "x_values": [
            80,
            120
          ],
          "variant_override": [
            {
              "id": "full",
              "label": {
                "zh": "WFAN Full",
                "en": "WFAN Full"
              },
              "tensor": "80 → 120 episodes",
              "tokens": 384,
              "world_supervision": true,
              "control": {
                "zh": "相同留出集与任务协议",
                "en": "Same held-out set and task protocol"
              }
            }
          ],
          "tasks": [
            "five_bowls",
            "desk_cleanup",
            "fast_food"
          ],
          "description": {
            "zh": "真机三任务套件：五碗叠放、桌面清理、快餐店配餐。逐任务匹配示范与预算，实测指标待核验。",
            "en": "Real-robot suite: Five-Bowl Stacking, Tabletop Cleanup, and Fast-Food Meal Assembly. Match demonstrations and budget per task; measurements await verification."
          }
        }
      ]
    },
    {
      "id": "systems",
      "label": {
        "zh": "缓存与延迟",
        "en": "Cache & latency"
      },
      "priority": "SYSTEMS",
      "title": {
        "zh": "相同动作，多少计算？",
        "en": "The same actions. How much compute?"
      },
      "description": {
        "zh": "先验证数值一致性，再比较单次规划的端到端延迟与分模块成本。",
        "en": "Verify numerical agreement first, then compare end-to-end planning latency and component costs."
      },
      "status": "planned",
      "controlled": {
        "zh": "RTX 4090、batch 1、相同 dtype、检查点、输入与初始噪声；50 次预热，至少 500 次同步计时。",
        "en": "RTX 4090, batch 1, identical dtype, checkpoint, inputs, and initial noise; 50 warm-up calls and at least 500 synchronized measurements."
      },
      "caution": {
        "zh": "规划吞吐 1000/ms 不等于控制频率；20 Hz 是配置的指令时间网格。实测延迟、P50/P95、显存与数值误差都待回填。",
        "en": "Planning throughput (1000/ms) is not control frequency. 20 Hz is the configured command grid. Latency, P50/P95, memory, and numerical error are pending."
      },
      "variants": [
        {
          "id": "cached",
          "label": {
            "zh": "逐层条件缓存",
            "en": "Cached conditions"
          },
          "tensor": "prepare_conditions + denoise_cached",
          "tokens": 384,
          "world_supervision": null,
          "control": {
            "zh": "每次规划构建一次",
            "en": "One condition build per plan"
          }
        },
        {
          "id": "uncached",
          "label": {
            "zh": "非缓存前向",
            "en": "Uncached forward"
          },
          "tensor": "Full forward × N",
          "tokens": 384,
          "world_supervision": null,
          "control": {
            "zh": "每轮重算条件",
            "en": "Recompute conditions each iteration"
          }
        }
      ],
      "lines": [
        {
          "id": "latency",
          "label": {
            "zh": "RTX 4090 · 单次规划",
            "en": "RTX 4090 · per planning call"
          },
          "status": "planned",
          "hardware": "RTX 4090 · batch 1",
          "metrics": null,
          "x_values": [
            1,
            2,
            5,
            10,
            20
          ]
        }
      ]
    }
  ],
  "realRobot": {
    "tasks": [
      {
        "id": "five_bowls",
        "title": {
          "zh": "五碗叠放",
          "en": "Five-Bowl Stacking"
        },
        "short": {
          "zh": "01 · 五碗叠放",
          "en": "01 · Five-Bowl Stacking"
        },
        "status": "running",
        "challengeTag": {
          "zh": "多步精密对准",
          "en": "Multi-step precise alignment"
        },
        "challenge": {
          "zh": "连续精密叠放",
          "en": "Sequential precision stacking"
        },
        "protocolNote": {
          "zh": "评测协议：匹配示范集与训练预算，无遥操作自主执行。逐回合记录、权重绑定与实测结果待核验。",
          "en": "Evaluation protocol: matched demonstrations and training budget, autonomous execution without teleoperation. Episode records, checkpoint bindings, and measurements await verification."
        },
        "episodes": null,
        "wfan": {
          "videoSrc": null,
          "poster": null,
          "successRate": null,
          "stageProgress": null,
          "summary": {
            "zh": "实测结果待核验",
            "en": "Measurements pending verification"
          },
          "config": "SO-101 · 32-D · H32",
          "audio": null,
          "fps": null
        },
        "pi05": {
          "videoSrc": null,
          "poster": null,
          "successRate": null,
          "stageProgress": null,
          "summary": {
            "zh": "实测结果待核验",
            "en": "Measurements pending verification"
          },
          "config": {
            "zh": "匹配数据与训练预算",
            "en": "Matched Data & Budget"
          },
          "audio": null,
          "fps": null
        },
        "chapters": []
      },
      {
        "id": "desk_cleanup",
        "title": {
          "zh": "桌面清理",
          "en": "Tabletop Cleanup"
        },
        "short": {
          "zh": "02 · 桌面清理",
          "en": "02 · Tabletop Cleanup"
        },
        "status": "running",
        "challengeTag": {
          "zh": "长程杂乱清理",
          "en": "Long-horizon clutter clearing"
        },
        "challenge": {
          "zh": "多物体顺序拾取归类",
          "en": "Sequential pickup and sorting of multiple objects"
        },
        "protocolNote": {
          "zh": "评测协议：匹配示范集与训练预算，无遥操作自主执行。逐回合记录、权重绑定与实测结果待核验。",
          "en": "Evaluation protocol: matched demonstrations and training budget, autonomous execution without teleoperation. Episode records, checkpoint bindings, and measurements await verification."
        },
        "episodes": null,
        "wfan": {
          "videoSrc": null,
          "poster": null,
          "successRate": null,
          "stageProgress": null,
          "summary": {
            "zh": "实测结果待核验",
            "en": "Measurements pending verification"
          },
          "config": "SO-101 · 32-D · H32",
          "audio": null,
          "fps": null
        },
        "pi05": {
          "videoSrc": null,
          "poster": null,
          "successRate": null,
          "stageProgress": null,
          "summary": {
            "zh": "实测结果待核验",
            "en": "Measurements pending verification"
          },
          "config": {
            "zh": "匹配数据与训练预算",
            "en": "Matched Data & Budget"
          },
          "audio": null,
          "fps": null
        },
        "chapters": []
      },
      {
        "id": "fast_food",
        "title": {
          "zh": "快餐店配餐",
          "en": "Fast-Food Meal Assembly"
        },
        "short": {
          "zh": "03 · 快餐店配餐",
          "en": "03 · Fast-Food Meal Assembly"
        },
        "status": "running",
        "challengeTag": {
          "zh": "多阶段组合规划",
          "en": "Multi-stage assembly planning"
        },
        "challenge": {
          "zh": "按单多品类组合配餐",
          "en": "Order-conditioned assembly across food categories"
        },
        "protocolNote": {
          "zh": "评测协议：匹配示范集与训练预算，无遥操作自主执行。逐回合记录、权重绑定与实测结果待核验。",
          "en": "Evaluation protocol: matched demonstrations and training budget, autonomous execution without teleoperation. Episode records, checkpoint bindings, and measurements await verification."
        },
        "episodes": null,
        "wfan": {
          "videoSrc": null,
          "poster": null,
          "successRate": null,
          "stageProgress": null,
          "summary": {
            "zh": "实测结果待核验",
            "en": "Measurements pending verification"
          },
          "config": "SO-101 · 32-D · H32",
          "audio": null,
          "fps": null
        },
        "pi05": {
          "videoSrc": null,
          "poster": null,
          "successRate": null,
          "stageProgress": null,
          "summary": {
            "zh": "实测结果待核验",
            "en": "Measurements pending verification"
          },
          "config": {
            "zh": "匹配数据与训练预算",
            "en": "Matched Data & Budget"
          },
          "audio": null,
          "fps": null
        },
        "chapters": []
      }
    ]
  }
};
