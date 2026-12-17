/* Public report data. Operator estimates are separate from verified aggregates. Supports file://. */
window.WFAN_REPORT_DATA = {
  "project": "WFAN0",
  "status": "technical report",
  "evidence_scope": "Archived simulation, a 14-family comparison, LIBERO interventions, SO-101 held-out diagnostics, 12k control logs and separate operator estimates of five-bowl completion. Paired robot success rates remain open.",
  "report_study": {
    "edition": "2026-12-14",
    "sources": {
      "report": "WFANVLA 技术报告, 2026-12-11, §§ 4.1–5.4",
      "slides": "WFANVLA 技术汇报, 2026-12-11, slides 2–14",
      "robospa_table_15": "https://arxiv.org/pdf/2609.05324#page=22",
      "libero_reference": "https://github.com/Physical-Intelligence/openpi/tree/main/examples/libero#results"
    },
    "initialization": {
      "vlm_tensors": 604,
      "original_action_tensors": 0,
      "midtraining_steps": 22500
    },
    "frozen_libero": {
      "steps": 25000,
      "vlm_frozen": true,
      "lam_frozen": true,
      "execute_steps": 32,
      "episodes_per_suite": 100,
      "successes": [
        84,
        87,
        90,
        72
      ],
      "suite_order": [
        "Spatial",
        "Object",
        "Goal",
        "Long"
      ]
    },
    "libero_reference": {
      "Spatial": 98.8,
      "Object": 98.2,
      "Goal": 98,
      "Long": 92.4,
      "All": 96.85
    },
    "libero_moka": {
      "paired_scenes": 40,
      "both_lifted_two_pots": 22,
      "wfan_both_placed": 21,
      "pi05_both_placed": 13,
      "wfan_execution_prefix": 32,
      "pi05_execution_prefix": 5
    },
    "libero_intervention": {
      "metric": "Normalized six-axis flow velocity MSE at u=0.5. Fixed trained model and noise. No retraining.",
      "trajectories": 109,
      "windows": 128,
      "improved_vs_zero_d": 98,
      "future_feature_reductions_pct": [
        53.5,
        59.2,
        60.8
      ],
      "mse": {
        "full": 0.1171,
        "endpoint": 0.141,
        "zero_d": 0.2052,
        "no_semantic_language": 0.1339,
        "no_bridge_language": 0.1179,
        "no_language": 0.1504,
        "no_goal_pool": 0.1131
      }
    },
    "robospa": {
      "source": "WFANVLA §5.1, 14 task families. Reference: RoboSPA Table 15. Training and evaluation budgets differ.",
      "level_order": [
        "L3",
        "L5"
      ],
      "episodes_per_level": 100,
      "bowls": {
        "execute_steps": [
          10,
          10
        ],
        "cap": [
          600,
          600
        ],
        "note": "Separate from the older robospa archive, which used exec32 for bowls L3."
      },
      "rows": [
        {
          "task": {
            "zh": "五碗摆放",
            "en": "Stack five bowls"
          },
          "adaptation": "20k",
          "wfan": [
            74,
            27
          ],
          "pi05": [
            61,
            22
          ]
        },
        {
          "task": {
            "zh": "瓶杯摆放",
            "en": "Arrange bottles and cups"
          },
          "adaptation": "10k",
          "wfan": [
            96,
            56
          ],
          "pi05": [
            69,
            30
          ]
        },
        {
          "task": {
            "zh": "按铃、开微波炉、放物",
            "en": "Ring bell, open microwave, place item"
          },
          "adaptation": "10k",
          "wfan": [
            56,
            20
          ],
          "pi05": [
            37,
            11
          ]
        },
        {
          "task": {
            "zh": "按罐与物品归位",
            "en": "Press can and return objects"
          },
          "adaptation": "10k + 600",
          "wfan": [
            79,
            23
          ],
          "pi05": [
            47,
            18
          ]
        },
        {
          "task": {
            "zh": "汉堡薯条与按铃",
            "en": "Burger, fries and bell"
          },
          "adaptation": "10k",
          "wfan": [
            77,
            35
          ],
          "pi05": [
            57,
            34
          ]
        },
        {
          "task": {
            "zh": "顺时针按铃",
            "en": "Ring bells clockwise"
          },
          "adaptation": "10k",
          "wfan": [
            69,
            46
          ],
          "pi05": [
            45,
            28
          ]
        },
        {
          "task": {
            "zh": "重复双臂抬锅",
            "en": "Repeated two-arm pot lifts"
          },
          "adaptation": "10k",
          "wfan": [
            93,
            97
          ],
          "pi05": [
            63,
            63
          ]
        },
        {
          "task": {
            "zh": "移开积木",
            "en": "Sort blocks by color"
          },
          "adaptation": "10k",
          "wfan": [
            62,
            25
          ],
          "pi05": [
            24,
            18
          ]
        },
        {
          "task": {
            "zh": "放手机与按订书机",
            "en": "Place phone and press stapler"
          },
          "adaptation": "10k",
          "wfan": [
            35,
            0
          ],
          "pi05": [
            17,
            1
          ]
        },
        {
          "task": {
            "zh": "上秤、点击与归位",
            "en": "Weigh, tap and return"
          },
          "adaptation": "10k",
          "wfan": [
            10,
            0
          ],
          "pi05": [
            56,
            5
          ]
        },
        {
          "task": {
            "zh": "顺序点击物体",
            "en": "Tap objects in order"
          },
          "adaptation": "10k",
          "wfan": [
            28,
            1
          ],
          "pi05": [
            16,
            15
          ]
        },
        {
          "task": {
            "zh": "多瓶入桶",
            "en": "Move bottles into bucket"
          },
          "adaptation": "10k",
          "wfan": [
            56,
            45
          ],
          "pi05": [
            81,
            61
          ]
        },
        {
          "task": {
            "zh": "薯条面包分区",
            "en": "Separate fries and bread"
          },
          "adaptation": "10k",
          "wfan": [
            33,
            9
          ],
          "pi05": [
            58,
            36
          ]
        },
        {
          "task": {
            "zh": "移开扑克牌",
            "en": "Move playing cards"
          },
          "adaptation": "10k",
          "wfan": [
            53,
            36
          ],
          "pi05": [
            54,
            47
          ]
        }
      ]
    },
    "so101_hot_region": {
      "source": "assets/media/showcase/summary.csv",
      "horizon_s": 1.6,
      "patches": 64,
      "total_patches": 256,
      "copy_mse": 0.7964391446982821,
      "prediction_mse": 0.4705808081176309,
      "improved_windows": 114,
      "valid_windows": 116
    },
    "so101_pilot": {
      "source": "SO-101 five-bowl execution logs, 2026-12-11 and 2026-12-14, snapshot 2026-12-14. Run-level aggregates only.",
      "steps": 12000,
      "paired": false,
      "sampling": "Completed execution reports using matched controller settings and recording, aggregated over runs issuing commands. Days in chronological order. Each statistic is a median of per-run values. No episode outcomes inferred.",
      "handover": "Mean absolute difference over ten arm joints between previous final sent command and new first unconstrained target. Grippers excluded. Native units.",
      "wfan": {
        "reports": 60,
        "with_commands": 57,
        "by_day": [
          59,
          1
        ],
        "handover_p50": 0.9054,
        "handover_p95": 2.5267,
        "inference_ms": 530,
        "frame_age_ms": 645,
        "request_interval_s": 1.425
      },
      "pi05": {
        "reports": 13,
        "with_commands": 13,
        "by_day": [
          0,
          13
        ],
        "handover_p50": 1.405,
        "handover_p95": 3.8221,
        "inference_ms": 400,
        "frame_age_ms": 513,
        "request_interval_s": 1.294
      }
    }
  },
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
  "pot_replay": {
    "setting": "RoboSPA L5",
    "task": "Repeated bimanual pot lift",
    "views_of_same_run": true,
    "fps": 15,
    "frames": 322,
    "duration_seconds": 21.466666666666665,
    "audio": false,
    "width": 1440,
    "height": 1192,
    "poster": "assets/media/pot-horizons.jpg",
    "horizons": {
      "src": "assets/media/pot-horizons.mp4",
      "sha256": "f9101fcd19f560e970e6c806ea5eaa443c650f51fda588eee1f69df06b615415"
    },
    "arms": {
      "src": "assets/media/pot-arms.mp4",
      "sha256": "50eee6c020c66e9ce8f946bfe05122ed78d16482754e8dc84e6a3045ced67355"
    }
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
  "updated": "2026-12-17",
  "research_status": {
    "real_robot": "running",
    "hardware": "8 × RTX 4090",
    "confirmed_by": "project owner",
    "confirmed_on": "2026-12-09",
    "scope": {
      "zh": "五碗整局完成率已有现场估计。两份 12k 控制日志单独汇总，按布局配对的逐局评测仍待完成。",
      "en": "Field estimates are available for five-bowl completion. The two 12k control logs are separate. Matched trials with episode counts are pending."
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
    "flow_steps": 10,
    "command_dt": 0.05,
    "container_dim": 32,
    "embodiments": 9,
    "expert_layers": 18,
    "expert_width": 1024,
    "expert_heads": 8
  },
  "so101_control": {
    "checkpoint_step": 12000,
    "native_action_dim": 12,
    "control_hz": 20,
    "ticks_per_plan": 16,
    "replanning": "synchronous",
    "first_plan": {
      "command_ticks_at_waypoint": [
        8,
        10,
        13,
        16
      ]
    },
    "run_summary": {
      "complete_plans": 80,
      "commands_sent": 1280,
      "waypoints_reached_by_command": 719,
      "waypoint_range": [
        2,
        16
      ],
      "median_waypoints": 8,
      "median_execution_s": 0.800224,
      "median_inference_s": 0.529626,
      "median_request_interval_s": 1.423576,
      "request_intervals": 79
    }
  },
  "videos": [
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
        "zh": "所示仿真视频由负责人确认为自主执行。视频文件未裁剪或重编码；播放器可选择 1× / 2× / 4×。原始素材倍速、检查点与回合标识尚待补齐。这项仿真的默认配置为 H32 / EXEC10，尚未与该视频的准确权重绑定。章节为人工复查点，不代表阶段精确首次完成时刻。",
        "en": "The owner identifies the simulation clip as autonomous execution. The video file is neither cropped nor re-encoded; the player offers 1× / 2× / 4× speed. Original source speed, checkpoint, and episode identity remain unrecorded. H32 / EXEC10 is the default for this simulation. The exact checkpoint for this video remains unverified. Chapters are inspected review points, not exact first-completion times."
      }
    },
    {
      "id": "step12000_execution",
      "enabled": true,
      "preferred": false,
      "status": "verified",
      "src": "assets/media/so101-five-bowls.mp4",
      "poster": "assets/media/so101-five-bowls.jpg",
      "fps": 25,
      "audio": false,
      "title": {
        "zh": "双臂五碗叠放 · 真机执行",
        "en": "Two arms stacking five bowls on hardware"
      },
      "short": {
        "zh": "五碗叠放 · 真机执行",
        "en": "Five bowls · robot run"
      },
      "setting": {
        "zh": "双臂 SO-101 · 顶视与腕部实拍",
        "en": "Dual SO-101 arms · overhead and wrist cameras"
      },
      "caption": {
        "zh": "左臂放前两只碗，右臂依次放上其余三只。",
        "en": "The left arm places two bowls. The right arm adds the remaining three."
      },
      "autonomous": true,
      "source_speed": 2.5,
      "lockSpeed": false,
      "protocol_verified": false,
      "chapters": [
        {
          "time": 4,
          "label": {
            "zh": "左臂取碗",
            "en": "Left grasp"
          }
        },
        {
          "time": 15.2,
          "label": {
            "zh": "右臂接手",
            "en": "Right arm"
          }
        },
        {
          "time": 32.8,
          "label": {
            "zh": "最后落位",
            "en": "Final placement"
          }
        }
      ],
      "chapter_note": {
        "zh": "按 2.5 倍速成片的播放时间跳转。",
        "en": "Jump times refer to the 2.5× edit."
      },
      "protocol_note": {
        "zh": "同一次真机执行，保留从开场到放稳第五只碗的连续 886 帧。三次切入同步腕部视角，剪去双臂回原点的片尾。仅用于演示，不计入留出评测或配对成功率。",
        "en": "One continuous run ending just after release of the fifth bowl. Three synchronized wrist inserts, with the return to home trimmed. Excluded from held-out metrics and paired success rates."
      },
      "encoding": {
        "browser_codec": "H.264 High / yuv420p",
        "fast_start": true,
        "frames": 886,
        "duration_seconds": 35.44,
        "fps": 25,
        "width": 768,
        "height": 432,
        "cropped": true,
        "speed_changed": true,
        "source_sha256": "33b81926331b07f5c774cfad0f8f7885b269e37502bd44e37374483510562e0b",
        "browser_sha256": "bb19ab01c8159c456e0ff40a2d1ddb51bf8f8c0dd78602e0c8d5bf86b7770ace",
        "perspective_corrected": true,
        "source_width": 1920,
        "source_height": 480,
        "source_fps": 10,
        "source_speed": 2.5,
        "view_width": 640,
        "view_height": 480,
        "source_frames": 1030,
        "frame_interval": [
          0,
          885
        ],
        "wrist_inserts_inclusive": [
          [
            "left",
            116,
            165
          ],
          [
            "left",
            272,
            313
          ],
          [
            "right",
            770,
            818
          ]
        ]
      },
      "placement": "cover"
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
        "zh": "分离预测特征、世界模型辅助监督与基础策略三种影响。 真机任务为双臂五碗叠放。",
        "en": "Separate predicted features, world-model auxiliary supervision, and the base policy. The physical task is five-bowl stacking with two arms."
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
            "zh": "两份 12k 检查点已完成五碗离线验证，前 2k 步数据范围不同。五碗整局完成率已有现场估计，三项任务的配对结果仍待核验。",
            "en": "The two 12k policies have offline validation for five bowls. Data coverage differed over the first 2k steps. Field estimates cover five bowls, with paired results still pending for all three tasks."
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
      "priority": "P0",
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
        "zh": "诊断与预测核验",
        "en": "Diagnostics & forecast audit"
      },
      "priority": "DIAGNOSTICS",
      "title": {
        "zh": "预测质量与同权重敏感性。",
        "en": "Forecast quality and same-weight sensitivity."
      },
      "description": {
        "zh": "step12000 · 8条留出真机轨迹。Z1与Z2已核验；匹配训练及π₀.₅闭环对照仍在进行。",
        "en": "step12000 · 8 held-out real-robot trajectories. Z1 and Z2 are verified; matched training and closed-loop π₀.₅ comparisons remain in progress."
      },
      "status": "running",
      "controlled": {
        "zh": "固定step12000权重、8条留出轨迹与有效未来/动作掩码。Z2每窗口8组固定流时间u与高斯噪声；12个有效动作维，轨迹簇等权。",
        "en": "Fixed step12000 weights, 8 held-out trajectories, valid-future/action masks. Z2 uses 8 fixed flow times u and Gaussian noise draws per window; 12 valid action coordinates, equal trajectory-cluster weighting."
      },
      "caution": {
        "zh": "离线屏蔽存在分布偏移，并受观测历史等条件的共适应影响。D包含当前特征；置零D不能单独归因于未来预测。离线误差不等于闭环成功率，也不能替代匹配重训。",
        "en": "Inference masks shift the input distribution and interact with co-adapted conditions such as observation history. D includes current features, so zeroing D cannot isolate future prediction. Offline errors are not closed-loop success rates and do not replace matched retraining."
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
          "id": "feature_forecast",
          "label": {
            "zh": "真机留出集 · 三时点特征预测误差下降 (Z1)",
            "en": "Held-out real robot · three-horizon feature error reduction (Z1)"
          },
          "status": "verified",
          "hardware": "RTX 4090 · batch 1 · BF16",
          "evidence_kind": "z1",
          "variant_override": [
            {
              "id": "h0.4",
              "label": {
                "zh": "+0.4s",
                "en": "+0.4s"
              },
              "tensor": "Pτ → DINOv3(o[t+0.4])",
              "tokens": null,
              "world_supervision": null,
              "control": {
                "zh": "相同当前特征C基线；有效未来掩码",
                "en": "Same stay-current C baseline; valid future mask"
              }
            },
            {
              "id": "h0.8",
              "label": {
                "zh": "+0.8s",
                "en": "+0.8s"
              },
              "tensor": "Pτ → DINOv3(o[t+0.8])",
              "tokens": null,
              "world_supervision": null,
              "control": {
                "zh": "相同当前特征C基线；有效未来掩码",
                "en": "Same stay-current C baseline; valid future mask"
              }
            },
            {
              "id": "h1.6",
              "label": {
                "zh": "+1.6s",
                "en": "+1.6s"
              },
              "tensor": "Pτ → DINOv3(o[t+1.6])",
              "tokens": null,
              "world_supervision": null,
              "control": {
                "zh": "相同当前特征C基线；有效未来掩码",
                "en": "Same stay-current C baseline; valid future mask"
              }
            }
          ],
          "metrics": {
            "type": "bar",
            "unit": "%",
            "decimals": 2,
            "higher_better": true,
            "compare_baseline": false,
            "source": "WFAN0 step12000 · verified Z1 · equal trajectory-cluster weighting",
            "values": [
              {
                "variant": "h0.4",
                "value": 21.540926704714202,
                "ci95": [
                  20.05802010435549,
                  23.08552616300803
                ]
              },
              {
                "variant": "h0.8",
                "value": 26.053821721703617,
                "ci95": [
                  23.740670762412815,
                  28.29187583589203
                ]
              },
              {
                "variant": "h1.6",
                "value": 28.46783258922272,
                "ci95": [
                  26.81161843648304,
                  30.44772438340855
                ]
              }
            ],
            "notes": {
              "zh": "128个密集窗口，按有效未来掩码过滤；相对维持当前特征C的MSE下降。95%轨迹簇Bootstrap，20,000次重采样。",
              "en": "128 dense windows filtered by valid-future masks; MSE reduction relative to retaining current features C. 95% trajectory-cluster bootstrap, 20,000 resamples."
            }
          }
        },
        {
          "id": "flow_error",
          "label": {
            "zh": "同权重7档推理屏蔽 · Flow MSE (Z2)",
            "en": "Seven same-weight inference interventions · Flow MSE (Z2)"
          },
          "status": "verified",
          "hardware": "GPU 4 → GPU 6; sequential single-GPU execution",
          "variant_override": [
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
                "zh": "同一 step12000 权重；仅推理干预；单时距屏蔽以 C 替换 Pτ，保留 token 数",
                "en": "Same step12000 checkpoint; inference-only. Single-horizon masks replace Pτ with C while retaining token slots."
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
                "zh": "同一 step12000 权重；仅推理干预；单时距屏蔽以 C 替换 Pτ，保留 token 数",
                "en": "Same step12000 checkpoint; inference-only. Single-horizon masks replace Pτ with C while retaining token slots."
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
                "zh": "当前特征C及预测条件一并从D流移除",
                "en": "Removes both current C and forecast conditions from D"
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
                "zh": "同一 step12000 权重；仅推理干预；单时距屏蔽以 C 替换 Pτ，保留 token 数",
                "en": "Same step12000 checkpoint; inference-only. Single-horizon masks replace Pτ with C while retaining token slots."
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
                "zh": "同一 step12000 权重；仅推理干预；单时距屏蔽以 C 替换 Pτ，保留 token 数",
                "en": "Same step12000 checkpoint; inference-only. Single-horizon masks replace Pτ with C while retaining token slots."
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
                "zh": "同一 step12000 权重；仅推理干预；单时距屏蔽以 C 替换 Pτ，保留 token 数",
                "en": "Same step12000 checkpoint; inference-only. Single-horizon masks replace Pτ with C while retaining token slots."
              }
            },
            {
              "id": "no_explicit_diff",
              "label": {
                "zh": "移除显式差分",
                "en": "No explicit difference"
              },
              "tensor": "[C, Pτ, 0]",
              "tokens": 384,
              "world_supervision": true,
              "control": {
                "zh": "同一 step12000 权重；仅推理干预；单时距屏蔽以 C 替换 Pτ，保留 token 数",
                "en": "Same step12000 checkpoint; inference-only. Single-horizon masks replace Pτ with C while retaining token slots."
              }
            }
          ],
          "metrics": {
            "type": "bar",
            "unit": "Flow MSE",
            "higher_better": false,
            "source": "WFAN0 step12000 · verified Z2 · dense128 / 8 trajectories",
            "values": [
              {
                "variant": "normal",
                "value": 0.12243602177181856,
                "ci95": [
                  0.09787030675928463,
                  0.14960015025592516
                ],
                "delta_ci95": [
                  0,
                  0
                ]
              },
              {
                "variant": "erase_future",
                "value": 0.11927433447735325,
                "ci95": [
                  0.09478077592883594,
                  0.14585164208676815
                ],
                "delta_ci95": [
                  -0.005187461698426432,
                  -0.0011722206714352978
                ]
              },
              {
                "variant": "zero_d",
                "value": 0.13872648103358642,
                "ci95": [
                  0.11569690846249614,
                  0.1643451057573202
                ],
                "delta_ci95": [
                  0.006098919295197902,
                  0.028890633678329804
                ]
              },
              {
                "variant": "mask_04",
                "value": 0.12104668420744247,
                "ci95": [
                  0.09652008141411912,
                  0.14813533882849583
                ],
                "delta_ci95": [
                  -0.002568949390877151,
                  -0.000255303307213243
                ]
              },
              {
                "variant": "mask_08",
                "value": 0.12061000576721881,
                "ci95": [
                  0.09598031405934648,
                  0.1478622556608201
                ],
                "delta_ci95": [
                  -0.003053107434766389,
                  -0.0007010918634478003
                ]
              },
              {
                "variant": "mask_16",
                "value": 0.12167012750725803,
                "ci95": [
                  0.0974584820939981,
                  0.14835270531281708
                ],
                "delta_ci95": [
                  -0.001551742257049682,
                  0.00008394216319942221
                ]
              },
              {
                "variant": "no_explicit_diff",
                "value": 0.11890490920836783,
                "ci95": [
                  0.09440893993456712,
                  0.14626402949559747
                ],
                "delta_ci95": [
                  -0.005680967766915046,
                  -0.0015938032887561349
                ]
              }
            ],
            "notes": {
              "zh": "同一权重下七种推理条件；8 条留出轨迹、128 个窗口；轨迹等权。不是七个训练模型，也不是真机成功率。区间与有符号时间段差异见原始报告。",
              "en": "Seven inference conditions under one checkpoint; 8 held-out trajectories, 128 windows, equal trajectory weighting. Not seven trained models or robot success rates. Intervals and signed temporal differences remain in the raw report."
            },
            "decimals": 4
          },
          "evidence_kind": "z2"
        },
        {
          "id": "real_so101",
          "label": {
            "zh": "SO-101 · 真机训练与π₀.₅对照",
            "en": "SO-101 · real-robot training & π₀.₅ comparison"
          },
          "status": "running",
          "hardware": "8 × RTX 4090",
          "metrics": null,
          "description": {
            "zh": "五碗整局完成率已在真机章节单列现场估计。按相同布局配对的完成率仍待逐局计分。",
            "en": "The robot section reports field estimates for five bowls. Completion on matched layouts still requires episode-level scoring."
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
        "zh": "缓存数值一致不等于速度提升。N=50只是积分参考解，非真实动作；N增大不保证示范误差降低。20Hz仅为配置的动作时间网格，不是实测控制频率。",
        "en": "Numerical cache agreement is not a speedup measurement. N=50 is a numerical integration reference, not ground truth; larger N need not reduce demonstration error. 20Hz is the configured action-time grid, not a measured control rate."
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
          ],
          "evidence_kind": "systems",
          "pending_note": {
            "zh": "Z3数值门禁已通过，Z4收敛已测。毫秒级延迟、P50/P95和控制频率尚未计时，等待独占环境。",
            "en": "Z3 numerical agreement passed and Z4 convergence was measured. Millisecond latency, P50/P95 and control frequency remain unmeasured pending an exclusive environment."
          }
        }
      ]
    }
  ],
  "realRobot": {
    "correctionProbe": {
      "status": "verified_offline",
      "metric": "normalized_action_mae",
      "aggregation": "Mean over 32 steps, 12 active coordinates and four matched noise draws per window, then over windows.",
      "step_pair": [
        12000,
        12200
      ],
      "euler_steps": 10,
      "draw_indices_for_mae": [
        4,
        5,
        6,
        7
      ],
      "steps_per_window": 32,
      "active_dimensions": 12,
      "source_sha256": [
        "c2e0e134789b78256c4796271e9056b186f9153097ba206d8b0c5d88c4067b6a",
        "7058b1ea375856f84dd12e4bb67a21b4341246b53e508733752362b914168bcb"
      ],
      "recovery": {
        "windows": 128,
        "demos": 8,
        "mae_12000": 0.13576431088286198,
        "mae_12200": 0.06747327731779706,
        "windows_lower": 124,
        "demos_lower": 8,
        "mae_by_demo": [
          [
            0.1225614325299702,
            0.06257688786334843
          ],
          [
            0.14166936484478754,
            0.06542030270825212
          ],
          [
            0.13936363602735233,
            0.06550563400780914
          ],
          [
            0.13489486626545735,
            0.06900448804950325
          ],
          [
            0.1461360186940984,
            0.07338214773973561
          ],
          [
            0.13294171979324668,
            0.06206166339872018
          ],
          [
            0.1431773402481724,
            0.0726732449298062
          ],
          [
            0.12537010865981082,
            0.06916184984520157
          ]
        ]
      },
      "before_close": {
        "windows": 64,
        "demos": 8,
        "mae_12000": 0.1587171822157405,
        "mae_12200": 0.06611957460614122,
        "windows_lower": 64,
        "demos_lower": 8,
        "mae_by_demo": [
          [
            0.14065010497656755,
            0.0642726806260517
          ],
          [
            0.16495314062184244,
            0.06697891206702404
          ],
          [
            0.15944126808217618,
            0.062104797984602556
          ],
          [
            0.1772571752822453,
            0.06635074778875112
          ],
          [
            0.1679639490007124,
            0.07862800503740648
          ],
          [
            0.14520075868682625,
            0.05932327354548287
          ],
          [
            0.15536008927444792,
            0.06549455404061415
          ],
          [
            0.15891097180110592,
            0.06580362575919689
          ]
        ]
      },
      "carry_transition": {
        "windows": 64,
        "demos": 8,
        "mae_12000": 0.11281143954998345,
        "mae_12200": 0.06882698002945291,
        "windows_lower": 60,
        "demos_lower": 8,
        "mae_by_demo": [
          [
            0.10447276008337288,
            0.060881095100645176
          ],
          [
            0.11838558906773262,
            0.06386169334948022
          ],
          [
            0.11928600397252846,
            0.06890647003101573
          ],
          [
            0.09253255724866942,
            0.07165822831025537
          ],
          [
            0.12430808838748438,
            0.06813629044206475
          ],
          [
            0.12068268089966712,
            0.06480005325195748
          ],
          [
            0.1309945912218969,
            0.07985193581899826
          ],
          [
            0.09182924551851575,
            0.07252007393120626
          ]
        ]
      },
      "original": {
        "windows": 116,
        "demos": 8,
        "mae_12000": 0.09220722650101769,
        "mae_12200": 0.09153585043886808,
        "windows_lower": 64,
        "demos_lower": 6
      },
      "group_definition": "Recovery held-out set of 8 corrective demos, with 8 windows anchored before and 8 after the first gripper-close command per demo. Pairs within each subgroup follow the same anonymous demo order. The original held-out set has 116 complete windows from 8 other demos. Overlapping windows are not independent trials."
    },
    "tasks": [
      {
        "id": "five_bowls",
        "title": {
          "zh": "五碗叠放",
          "en": "Five-Bowl Stacking"
        },
        "short": {
          "zh": "五碗叠放 · 真机闭环",
          "en": "Five bowls · robot trials"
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
          "zh": "现场估计与两份 12k 控制日志分别记录。正式对照按初始布局配对，保留所有失败回合并记录故障剔除原因。",
          "en": "Field estimates are separate from the two 12k controller logs. Match initial layouts for formal trials, retain failures and document any excluded hardware faults."
        },
        "episodes": null,
        "wfan": {
          "videoSrc": null,
          "poster": null,
          "successRate": null,
          "stageProgress": null,
          "summary": {
            "zh": "配对结果待核验",
            "en": "Paired results pending verification"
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
            "zh": "配对结果待核验",
            "en": "Paired results pending verification"
          },
          "config": "SO-101 · 32-D · H32",
          "audio": null,
          "fps": null
        },
        "chapters": [],
        "fieldEstimate": {
          "status": "field_estimate",
          "as_of": "2026-12-15",
          "source": "Operator estimates from SO-101 trials. No episode-level tally or count of exclusions was supplied.",
          "metric": "five_bowl_episode_completion",
          "unit": "percent",
          "all_bowls_required": 5,
          "autonomous_retries_allowed": true,
          "arm_faults_excluded_for_both": true,
          "paired_by_layout": null,
          "wfan": {
            "checkpoint_step": 12200,
            "estimated_percent": 99,
            "successful_episodes": null,
            "eligible_episodes": null,
            "excluded_arm_faults": null
          },
          "pi05": {
            "checkpoint_step": 12000,
            "estimated_percent": 87,
            "successful_episodes": null,
            "eligible_episodes": null,
            "excluded_arm_faults": null
          },
          "wfan_training": {
            "resumed_from_step": 12000,
            "original_train": 120,
            "original_held_out": 8,
            "added_train": 34,
            "added_held_out": 8
          },
          "observation": {
            "zh": "补充首碗抓取示范并继续训练后，现场团队在这轮试跑中没有再观察到 WFAN0 抓不起第一只碗的情况。",
            "en": "After further training with demonstrations targeting the first grasp, the team saw no repeat of WFAN0’s earlier difficulty picking up the first bowl in this round of trials."
          },
          "scope": {
            "zh": "五只碗全部叠好才算完成一局。允许机器人自主补抓，两组均排除机械臂故障。",
            "en": "Completion requires stacking all five bowls. The robot may retry a grasp on its own. Both estimates exclude arm faults."
          },
          "evidence": {
            "zh": "现场团队尚未逐局统计成败和剔除次数。两组使用的训练数据和训练步数不同，这一差距不能单独归因于双路径机制。",
            "en": "The team has no episode-by-episode tally or count of excluded faults. The policies used different training data and step counts, so this gap cannot isolate the effect of the two pathways."
          }
        }
      }
    ]
  },
  "step12000": {
    "status": "verified",
    "checkpoint_step": 12000,
    "checkpoint_sha256": "b83e25abcaa8cde22d59795171e2f6320890c349a74ef4518eb67fa66087793a",
    "source_summary_sha256": "1b93cd00c6ad179af6bc56eed919b934f2b03c27f42428a6ef4da7734248f425",
    "independent_trajectories": 8,
    "window_sets": {
      "standard": 32,
      "dense": 128,
      "unique": 152
    },
    "bootstrap": {
      "unit": "trajectory",
      "paired": true,
      "replicates": 20000,
      "seed": 12000,
      "confidence_level": 0.95,
      "method": "percentile; pointwise, not simultaneous"
    },
    "z1": {
      "standard": [
        {
          "horizon": 0.4,
          "valid_windows": 32,
          "reduction": {
            "estimate": 22.55407140420114,
            "ci95": [
              16.044668192153058,
              27.484372662198208
            ]
          },
          "causal_mse": {
            "estimate": 0.11664341331925243,
            "ci95": [
              0.10058354120701551,
              0.13371767557691783
            ]
          },
          "current_mse": {
            "estimate": 0.1506127119064331,
            "ci95": [
              0.12308730860240757,
              0.17904092702665364
            ]
          },
          "posterior_mse": {
            "estimate": 0.11230307607911527,
            "ci95": [
              0.09578484890516847,
              0.12967475363984704
            ]
          },
          "causal_cosine": {
            "estimate": 0.9379067327827215,
            "ci95": [
              0.9284027609974146,
              0.9469208717346191
            ]
          },
          "posterior_cosine": {
            "estimate": 0.9402606710791588,
            "ci95": [
              0.9304697483777999,
              0.9496073145419359
            ]
          }
        },
        {
          "horizon": 0.8,
          "valid_windows": 32,
          "reduction": {
            "estimate": 28.809556572549987,
            "ci95": [
              23.099129413815778,
              33.006718534155546
            ]
          },
          "causal_mse": {
            "estimate": 0.15217571356333792,
            "ci95": [
              0.13278298160294072,
              0.17504517850466073
            ]
          },
          "current_mse": {
            "estimate": 0.21375862578861415,
            "ci95": [
              0.17593814502470195,
              0.25114179169759154
            ]
          },
          "posterior_mse": {
            "estimate": 0.1469918538350612,
            "ci95": [
              0.12609913642518222,
              0.16993336635641754
            ]
          },
          "causal_cosine": {
            "estimate": 0.917608605697751,
            "ci95": [
              0.904500987380743,
              0.928668612614274
            ]
          },
          "posterior_cosine": {
            "estimate": 0.9205992724746466,
            "ci95": [
              0.9073086548596621,
              0.9327007504645735
            ]
          }
        },
        {
          "horizon": 1.6,
          "valid_windows": 32,
          "reduction": {
            "estimate": 29.46393850697341,
            "ci95": [
              23.92187098407077,
              34.702019057522634
            ]
          },
          "causal_mse": {
            "estimate": 0.19118634588085115,
            "ci95": [
              0.17027986142784357,
              0.21577792055904865
            ]
          },
          "current_mse": {
            "estimate": 0.2710476624779403,
            "ci95": [
              0.23926507448777556,
              0.3058685109950601
            ]
          },
          "posterior_mse": {
            "estimate": 0.18522157752886415,
            "ci95": [
              0.16567425360553897,
              0.20797266880981624
            ]
          },
          "causal_cosine": {
            "estimate": 0.8952873237431049,
            "ci95": [
              0.8807405009865761,
              0.9075149568729102
            ]
          },
          "posterior_cosine": {
            "estimate": 0.8985704053193331,
            "ci95": [
              0.8852171525359154,
              0.9102011566050351
            ]
          }
        }
      ],
      "dense": [
        {
          "horizon": 0.4,
          "valid_windows": 120,
          "reduction": {
            "estimate": 21.540926704714202,
            "ci95": [
              20.05802010435549,
              23.08552616300803
            ]
          },
          "causal_mse": {
            "estimate": 0.11786434603855014,
            "ci95": [
              0.106907586256663,
              0.12794013656675818
            ]
          },
          "current_mse": {
            "estimate": 0.1502239844140907,
            "ci95": [
              0.13553699718167384,
              0.16411017496371644
            ]
          },
          "posterior_mse": {
            "estimate": 0.11156340468054016,
            "ci95": [
              0.10135425018767515,
              0.12118085970481236
            ]
          },
          "causal_cosine": {
            "estimate": 0.9372566352287928,
            "ci95": [
              0.9316366431862115,
              0.9433913066983224
            ]
          },
          "posterior_cosine": {
            "estimate": 0.9405398920178413,
            "ci95": [
              0.9350585356354713,
              0.9463305289546649
            ]
          }
        },
        {
          "horizon": 0.8,
          "valid_windows": 120,
          "reduction": {
            "estimate": 26.053821721703617,
            "ci95": [
              23.740670762412815,
              28.29187583589203
            ]
          },
          "causal_mse": {
            "estimate": 0.15470675515631835,
            "ci95": [
              0.14206547159701585,
              0.1657945178449154
            ]
          },
          "current_mse": {
            "estimate": 0.20921534926941,
            "ci95": [
              0.19200816371788582,
              0.22488353531807662
            ]
          },
          "posterior_mse": {
            "estimate": 0.14987853399167458,
            "ci95": [
              0.13785164840519426,
              0.1609190698713064
            ]
          },
          "causal_cosine": {
            "estimate": 0.9162572607398033,
            "ci95": [
              0.9100036988655726,
              0.9234230188156168
            ]
          },
          "posterior_cosine": {
            "estimate": 0.9187689488132794,
            "ci95": [
              0.9123600562413534,
              0.9257125839839379
            ]
          }
        },
        {
          "horizon": 1.6,
          "valid_windows": 116,
          "reduction": {
            "estimate": 28.46783258922272,
            "ci95": [
              26.81161843648304,
              30.44772438340855
            ]
          },
          "causal_mse": {
            "estimate": 0.1941766327069629,
            "ci95": [
              0.17846982140714923,
              0.20948039784672715
            ]
          },
          "current_mse": {
            "estimate": 0.27145358477940873,
            "ci95": [
              0.25274594943449347,
              0.29115918308452116
            ]
          },
          "posterior_mse": {
            "estimate": 0.1895515778057632,
            "ci95": [
              0.1752544566279366,
              0.204256310043413
            ]
          },
          "causal_cosine": {
            "estimate": 0.8932922262521017,
            "ci95": [
              0.8845337877316135,
              0.9023133206908546
            ]
          },
          "posterior_cosine": {
            "estimate": 0.8959464512765407,
            "ci95": [
              0.8874065550070788,
              0.9043059999389308
            ]
          }
        }
      ]
    },
    "z2": {
      "normal": {
        "flow_mse": {
          "estimate": 0.12243602177181856,
          "ci95": [
            0.09787030675928463,
            0.14960015025592516
          ]
        },
        "flow_delta": {
          "estimate": 0,
          "ci95": [
            0,
            0
          ]
        },
        "action_rmse": {
          "estimate": 0.1934645659980988,
          "ci95": [
            0.15983398792875705,
            0.22977406865436253
          ]
        },
        "action_mae": {
          "estimate": 0.08817822794277057,
          "ci95": [
            0.0752165993317992,
            0.10206640290051727
          ]
        }
      },
      "erase_future": {
        "flow_mse": {
          "estimate": 0.11927433447735325,
          "ci95": [
            0.09478077592883594,
            0.14585164208676815
          ]
        },
        "flow_delta": {
          "estimate": -0.0031616872944653096,
          "ci95": [
            -0.005187461698426432,
            -0.0011722206714352978
          ]
        },
        "action_rmse": {
          "estimate": 0.19119866329812965,
          "ci95": [
            0.15728071365294505,
            0.22734915452707796
          ]
        },
        "action_mae": {
          "estimate": 0.08715009184385963,
          "ci95": [
            0.07376121269017814,
            0.10127185814978501
          ]
        }
      },
      "zero_d": {
        "flow_mse": {
          "estimate": 0.13872648103358642,
          "ci95": [
            0.11569690846249614,
            0.1643451057573202
          ]
        },
        "flow_delta": {
          "estimate": 0.016290459261767865,
          "ci95": [
            0.006098919295197902,
            0.028890633678329804
          ]
        },
        "action_rmse": {
          "estimate": 0.2055711847707219,
          "ci95": [
            0.1791529755891999,
            0.23267902590912592
          ]
        },
        "action_mae": {
          "estimate": 0.10884562391667166,
          "ci95": [
            0.09449418896521461,
            0.12255164983330297
          ]
        }
      },
      "mask_04": {
        "flow_mse": {
          "estimate": 0.12104668420744247,
          "ci95": [
            0.09652008141411912,
            0.14813533882849583
          ]
        },
        "flow_delta": {
          "estimate": -0.001389337564376092,
          "ci95": [
            -0.002568949390877151,
            -0.000255303307213243
          ]
        },
        "action_rmse": {
          "estimate": 0.19261788786336062,
          "ci95": [
            0.15847168658171154,
            0.22886718048833007
          ]
        },
        "action_mae": {
          "estimate": 0.08782470226365166,
          "ci95": [
            0.07463791192284124,
            0.10177356601222916
          ]
        }
      },
      "mask_08": {
        "flow_mse": {
          "estimate": 0.12061000576721881,
          "ci95": [
            0.09598031405934648,
            0.1478622556608201
          ]
        },
        "flow_delta": {
          "estimate": -0.0018260160045997509,
          "ci95": [
            -0.003053107434766389,
            -0.0007010918634478003
          ]
        },
        "action_rmse": {
          "estimate": 0.19214281220217808,
          "ci95": [
            0.15785830501224507,
            0.22872011229393116
          ]
        },
        "action_mae": {
          "estimate": 0.0875717818799701,
          "ci95": [
            0.07442448178376943,
            0.10158889068713506
          ]
        }
      },
      "mask_16": {
        "flow_mse": {
          "estimate": 0.12167012750725803,
          "ci95": [
            0.0974584820939981,
            0.14835270531281708
          ]
        },
        "flow_delta": {
          "estimate": -0.0007658942645605293,
          "ci95": [
            -0.001551742257049682,
            0.00008394216319942221
          ]
        },
        "action_rmse": {
          "estimate": 0.1930105906059678,
          "ci95": [
            0.1597778746373778,
            0.22903692746149087
          ]
        },
        "action_mae": {
          "estimate": 0.08796697894265548,
          "ci95": [
            0.07509996576709482,
            0.10168579706193857
          ]
        }
      },
      "no_explicit_diff": {
        "flow_mse": {
          "estimate": 0.11890490920836783,
          "ci95": [
            0.09440893993456712,
            0.14626402949559747
          ]
        },
        "flow_delta": {
          "estimate": -0.0035311125634507334,
          "ci95": [
            -0.005680967766915046,
            -0.0015938032887561349
          ]
        },
        "action_rmse": {
          "estimate": 0.19060919107879173,
          "ci95": [
            0.1565771130908409,
            0.22705928748315696
          ]
        },
        "action_mae": {
          "estimate": 0.0869867238566086,
          "ci95": [
            0.0737790864872315,
            0.1009968862229588
          ]
        }
      }
    },
    "z3": {
      "standard": {
        "included_windows": 32,
        "excluded_windows": 0,
        "max_action_error": 0,
        "mean_action_error": 0
      },
      "dense": {
        "included_windows": 116,
        "excluded_windows": 12,
        "max_action_error": 0,
        "mean_action_error": 0
      }
    },
    "z4": [
      {
        "n": 1,
        "vs_n50_rmse": {
          "estimate": 0.04536893521427463,
          "ci95": [
            0.04017987160257129,
            0.051269456185822807
          ]
        },
        "vs_gt_rmse": {
          "estimate": 0.18944193049076427,
          "ci95": [
            0.1588771359449891,
            0.22154486247263463
          ]
        },
        "vs_gt_mae": {
          "estimate": 0.0923169287749909,
          "ci95": [
            0.08013341992872752,
            0.10524086872098715
          ]
        }
      },
      {
        "n": 2,
        "vs_n50_rmse": {
          "estimate": 0.03230023853603948,
          "ci95": [
            0.028827941731059466,
            0.035780856264411014
          ]
        },
        "vs_gt_rmse": {
          "estimate": 0.19062001783962354,
          "ci95": [
            0.15845072824494386,
            0.2244775672753366
          ]
        },
        "vs_gt_mae": {
          "estimate": 0.0886355573482801,
          "ci95": [
            0.07590782181664345,
            0.10226693951941063
          ]
        }
      },
      {
        "n": 3,
        "vs_n50_rmse": {
          "estimate": 0.025947025631872022,
          "ci95": [
            0.02368169444268129,
            0.027963557163284625
          ]
        },
        "vs_gt_rmse": {
          "estimate": 0.1918657382168943,
          "ci95": [
            0.15897576042785355,
            0.22710086917462083
          ]
        },
        "vs_gt_mae": {
          "estimate": 0.08822646944759459,
          "ci95": [
            0.07531304673522055,
            0.10203569353126346
          ]
        }
      },
      {
        "n": 5,
        "vs_n50_rmse": {
          "estimate": 0.019062749620553064,
          "ci95": [
            0.017780932487632406,
            0.020220886717411273
          ]
        },
        "vs_gt_rmse": {
          "estimate": 0.19272772307820746,
          "ci95": [
            0.15919362620131985,
            0.22864204733588556
          ]
        },
        "vs_gt_mae": {
          "estimate": 0.08803764525792764,
          "ci95": [
            0.07499048151382245,
            0.10197359919577559
          ]
        }
      },
      {
        "n": 10,
        "vs_n50_rmse": {
          "estimate": 0.011344416419322786,
          "ci95": [
            0.010876434511951279,
            0.011798915858086298
          ]
        },
        "vs_gt_rmse": {
          "estimate": 0.1934645659980988,
          "ci95": [
            0.15983398792875705,
            0.22977406865436253
          ]
        },
        "vs_gt_mae": {
          "estimate": 0.08817822794277057,
          "ci95": [
            0.0752165993317992,
            0.10206640290051727
          ]
        }
      },
      {
        "n": 20,
        "vs_n50_rmse": {
          "estimate": 0.0055659839115077495,
          "ci95": [
            0.005475465944305991,
            0.005643171645218196
          ]
        },
        "vs_gt_rmse": {
          "estimate": 0.19410322333184632,
          "ci95": [
            0.16038735839640894,
            0.23052854527555086
          ]
        },
        "vs_gt_mae": {
          "estimate": 0.08891975610639746,
          "ci95": [
            0.07602689179086135,
            0.10280992770858123
          ]
        }
      },
      {
        "n": 50,
        "vs_n50_rmse": {
          "estimate": 0,
          "ci95": [
            0,
            0
          ]
        },
        "vs_gt_rmse": {
          "estimate": 0.19471908110378652,
          "ci95": [
            0.16087014686001952,
            0.23120471693907516
          ]
        },
        "vs_gt_mae": {
          "estimate": 0.08979377460232475,
          "ci95": [
            0.0768808548618283,
            0.10370234173229691
          ]
        }
      }
    ],
    "temporal_deterioration": {
      "rows": [
        "normal",
        "erase_future",
        "zero_d",
        "mask_04",
        "mask_08",
        "mask_16",
        "no_explicit_diff"
      ],
      "bins": [
        [
          1,
          8
        ],
        [
          9,
          16
        ],
        [
          17,
          32
        ]
      ],
      "values": [
        [
          0,
          0,
          0
        ],
        [
          -0.00007039478552182954,
          -0.0007944249422785488,
          -0.003313101139747504
        ],
        [
          0.02357975150329185,
          0.019173866603929085,
          0.008444489363090557
        ],
        [
          -0.00020337522440243283,
          -0.00058947814555807,
          -0.001079865264141916
        ],
        [
          -0.0003409886462671513,
          -0.0011783644302299223,
          -0.001664150612344678
        ],
        [
          -0.00011105736052748061,
          0.00003242846984924386,
          -0.0007120471279770113
        ],
        [
          -0.00039670315478572415,
          -0.0014284682997014186,
          -0.004140231323082
        ]
      ],
      "ci95": [
        [
          [
            0,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            0
          ]
        ],
        [
          [
            -0.002048851146159464,
            0.0018597666209701769
          ],
          [
            -0.00356652608487254,
            0.002166480858464881
          ],
          [
            -0.004249429339086702,
            -0.002293754173311374
          ]
        ],
        [
          [
            0.011274637593872538,
            0.035142071249234894
          ],
          [
            0.006185457323685432,
            0.03451237574743164
          ],
          [
            -0.011204259951569595,
            0.030440956061989488
          ]
        ],
        [
          [
            -0.0015135297009739729,
            0.0008191316734988963
          ],
          [
            -0.0021140950441441144,
            0.001127580362598607
          ],
          [
            -0.00203669226746185,
            -0.00020256666812304425
          ]
        ],
        [
          [
            -0.001389267618441749,
            0.0005699930718502388
          ],
          [
            -0.00258442082999491,
            0.00006240175995891883
          ],
          [
            -0.0026254476366339955,
            -0.000727535984020089
          ]
        ],
        [
          [
            -0.00029488373933541506,
            0.0000661845703199826
          ],
          [
            -0.0002337081116044033,
            0.0003067504867283466
          ],
          [
            -0.0022987960438082267,
            0.0015413570920922437
          ]
        ],
        [
          [
            -0.0017387570473359204,
            0.0008136814770273752
          ],
          [
            -0.003504275321140421,
            0.0004300177445087372
          ],
          [
            -0.006169593884793943,
            -0.0026412288678573925
          ]
        ]
      ],
      "definition": "RMSE(intervention) - RMSE(normal); positive = deterioration; normalized action units"
    },
    "latency_status": "planned",
    "closed_loop_success": null,
    "visualization": {
      "episode_id": "so101:bowls:execute_20261214_064115",
      "source_fps": 10,
      "fps": 25,
      "frames": 886,
      "duration_seconds": 35.44,
      "source_speed": 2.5,
      "feature_anchors": 884,
      "first_anchor_frame": 2,
      "color_scale": [
        0,
        31.8615044593811
      ],
      "colormap": "Inferno",
      "percentile": 99,
      "causal_targets": false,
      "src": "assets/media/so101-five-bowls.mp4",
      "poster": "assets/media/so101-five-bowls.jpg",
      "reviewed_frames": [
        {
          "id": "grasp",
          "time": 4,
          "source_time": 10,
          "frame": 100,
          "label": {
            "zh": "左臂接近",
            "en": "Left approach"
          },
          "src": "assets/media/z5_step12000/so101-064115/grasp.png",
          "sha256": "71e20da2c6aa805576abefac8c6f5eed9a08e9775c0d28a587eeeb36cbbb333d"
        },
        {
          "id": "transfer",
          "time": 7,
          "source_time": 17.5,
          "frame": 175,
          "label": {
            "zh": "移向盘子",
            "en": "Over the plate"
          },
          "src": "assets/media/z5_step12000/so101-064115/transfer.png",
          "sha256": "a497187496b22d32ffe65bf7f86ab6e36780a5e271b0b03c88567fba90a06324"
        },
        {
          "id": "handover",
          "time": 18.6,
          "source_time": 46.5,
          "frame": 465,
          "label": {
            "zh": "右臂转移",
            "en": "Right transfer"
          },
          "src": "assets/media/z5_step12000/so101-064115/handover.png",
          "sha256": "36bc1b2112215b8c7219db19b3942784ada1d14cf10916bcec07b71181772314"
        }
      ],
      "width": 768,
      "height": 432,
      "video_type": "SO-101 robot execution, overhead and synchronized wrist cameras",
      "comparison": {
        "poster": "assets/media/z5_step12000/so101-064115/transfer.png",
        "width": 2096,
        "height": 912,
        "poster_sha256": "a497187496b22d32ffe65bf7f86ab6e36780a5e271b0b03c88567fba90a06324"
      },
      "review_panel": {
        "x": 128,
        "y": 64,
        "width": 480,
        "height": 270,
        "gap": 8
      },
      "source_quad_xy": [
        [
          20,
          19
        ],
        [
          637,
          29
        ],
        [
          3,
          350
        ],
        [
          620,
          391
        ]
      ],
      "heatmap": {
        "src": "assets/media/z5_step12000/so101-064115/three-horizons.mp4",
        "poster": "assets/media/z5_step12000/so101-064115/three-horizons.jpg",
        "poster_frame": 175,
        "source_fps": 10,
        "fps": 25,
        "frames": 886,
        "duration_seconds": 35.44,
        "source_speed": 2.5,
        "width": 1600,
        "height": 632,
        "browser_sha256": "2929c30b8febebba4728f35594b849ac8a9b326db6cf8699fe07005d127d4a42",
        "poster_sha256": "27bf6388c571b11ca18a1e6f387ad2b80978538ea60a7111c3b9a6428b13de9c",
        "input_sha256": "33b81926331b07f5c774cfad0f8f7885b269e37502bd44e37374483510562e0b",
        "features_sha256": "50ce59eaa1d965641375e7933e5d550dbecf657b7e1f8e8c5bbe265cb2df8010",
        "checkpoint_sha256": "b83e25abcaa8cde22d59795171e2f6320890c349a74ef4518eb67fa66087793a",
        "offline_reconstruction": true,
        "visual_inputs": "uncropped RGB top, left and right wrist from the same recorded sample",
        "state_history": "causally resampled from recorded joint measurements, capped at latest available timestamp; no predictions until first history available",
        "display_view": "top",
        "feature_grid": [
          16,
          16
        ],
        "predicted": "L2(P_tau - C) per patch",
        "observed": "L2(C[t + offset] - C[t]) per patch",
        "horizon_frames": [
          4,
          8,
          16
        ],
        "valid_pairs_by_horizon": [
          880,
          876,
          868
        ],
        "missing": "Dash before a measured history is available or beyond the cut for the observed target.",
        "included_in_heldout_statistics": false
      }
    }
  },
  "comparison12k": {
    "status": "verified",
    "scope": "SO-101 five-bowl validation logs only. Base initializations and training curricula differ. No paired robot success data.",
    "metric": "val/loss_flow",
    "lower_better": true,
    "heldout_demos": 8,
    "windows": 32,
    "anchor_fractions": [
      0.1,
      0.35,
      0.6,
      0.85
    ],
    "batch": 64,
    "horizon": 32,
    "hz": 20,
    "valid_coordinates": 12,
    "train_demos": {
      "wfan_first_2000": 80,
      "wfan_after_2000": 120,
      "pi05": 120
    },
    "columns": [
      "step",
      "wfan",
      "pi05"
    ],
    "series": [
      [
        8000,
        0.1140486633812543,
        0.08834981589461677
      ],
      [
        8100,
        0.10711044506751932,
        0.09227436305081937
      ],
      [
        8200,
        0.11185758138890378,
        0.08740187645889819
      ],
      [
        8300,
        0.11158026484190486,
        0.09033057835767977
      ],
      [
        8400,
        0.11307682894403115,
        0.08838646637741476
      ],
      [
        8500,
        0.11401547311106697,
        0.0858932960400125
      ],
      [
        8600,
        0.11299997149035335,
        0.08972732910478953
      ],
      [
        8700,
        0.11453677085228264,
        0.09113854863971937
      ],
      [
        8800,
        0.11226785910548642,
        0.09205726537038572
      ],
      [
        8900,
        0.11420220814761706,
        0.09432848788856063
      ],
      [
        9000,
        0.1144798256282229,
        0.09189441088528838
      ],
      [
        9100,
        0.11450587856234051,
        0.09084539567993488
      ],
      [
        9200,
        0.11535339706460945,
        0.09121134431916289
      ],
      [
        9300,
        0.11559242659131996,
        0.09371411682514008
      ],
      [
        9400,
        0.11570036280318163,
        0.09205077984370291
      ],
      [
        9500,
        0.11498673786991276,
        0.09102523067849688
      ],
      [
        9600,
        0.11675111117074266,
        0.08939778144122101
      ],
      [
        9700,
        0.1163127631880343,
        0.09131302693276666
      ],
      [
        9800,
        0.1184476402704604,
        0.09133211351581849
      ],
      [
        9900,
        0.11946874629938975,
        0.09210328970220871
      ],
      [
        10000,
        0.11877936928067356,
        0.09246300405357033
      ],
      [
        10100,
        0.11522025990416296,
        0.09455507756501902
      ],
      [
        10200,
        0.11589847190771252,
        0.09331758104963228
      ],
      [
        10300,
        0.11584170159767382,
        0.09340451043681242
      ],
      [
        10400,
        0.11764380015665665,
        0.09650099618011154
      ],
      [
        10500,
        0.11846315386355855,
        0.09616731491405517
      ],
      [
        10600,
        0.11911928647896275,
        0.09541967941913754
      ],
      [
        10700,
        0.12124471977585927,
        0.0954102503019385
      ],
      [
        10800,
        0.12063954683253542,
        0.09406394531833939
      ],
      [
        10900,
        0.11962289901566692,
        0.09680082170234527
      ],
      [
        11000,
        0.1168415313004516,
        0.09649330223328434
      ],
      [
        11100,
        0.11751432035816833,
        0.09522811562055722
      ],
      [
        11200,
        0.11599174392176792,
        0.09646698282449506
      ],
      [
        11300,
        0.1192810186475981,
        0.0972293897648342
      ],
      [
        11400,
        0.11932286221417598,
        0.09601484751328826
      ],
      [
        11500,
        0.12143724039196968,
        0.09751962556038052
      ],
      [
        11600,
        0.12045143818249926,
        0.0966655068914406
      ],
      [
        11700,
        0.11935952052590437,
        0.09923986947978847
      ],
      [
        11800,
        0.12060510195442475,
        0.09921639965614304
      ],
      [
        11900,
        0.12128325531375594,
        0.0956790971395094
      ],
      [
        12000,
        0.12119382381206378,
        0.09663947744411416
      ]
    ],
    "series_sha256": "51de5d8afc6836cd4c1f1999a756901ee8745f3acc34d433e752fc78de5dd41f",
    "source": "Validation snapshots every 100 updates from 8000 through 12000. Each row is a logged mean, not an independent trial."
  },
  "bend12k": {
    "status": "exploratory",
    "checkpoint_sha256": "b83e25abcaa8cde22d59795171e2f6320890c349a74ef4518eb67fa66087793a",
    "scope": "WFAN0 only. CPU FP32. Four noise draws for bend, four independent draws for normalized action MAE. No reweighting experiment.",
    "train_windows": 120,
    "validation_windows": 116,
    "trajectories": 8,
    "steps": 10,
    "split_draws": [
      4,
      4
    ],
    "rho": 0.5134970976050436,
    "rho_ci95": [
      0.19549469248845314,
      0.7449130000255428
    ],
    "thresholds": {
      "p90": {
        "cutoff": 0.0012616368762141674,
        "episodes": 4,
        "hits": 5,
        "high_error_count": 12
      },
      "p95": {
        "cutoff": 0.0014484297553498753,
        "episodes": 2,
        "hits": 4,
        "high_error_count": 12
      }
    },
    "columns": [
      "bend",
      "mae"
    ],
    "points": [
      [
        0.00007013839593283944,
        0.05763755858060904
      ],
      [
        0.00007155773367950591,
        0.06051024314668515
      ],
      [
        0.00007343944872745256,
        0.050978201256384637
      ],
      [
        0.00008707658296308596,
        0.1216919658484888
      ],
      [
        0.00008848281202339381,
        0.04263926328803791
      ],
      [
        0.00009046491808595292,
        0.05098470270180163
      ],
      [
        0.00010062981747438471,
        0.040243113190702694
      ],
      [
        0.00010160026880878803,
        0.05480611067772164
      ],
      [
        0.00012008856743322971,
        0.07653916632610465
      ],
      [
        0.0001258315485614947,
        0.05976314769456318
      ],
      [
        0.0001462844845178668,
        0.10655598404688742
      ],
      [
        0.0001530654964106426,
        0.10304488767656039
      ],
      [
        0.0001626023600594939,
        0.05506762882320496
      ],
      [
        0.00016884488703300393,
        0.03985264275009589
      ],
      [
        0.00016932000713976159,
        0.11469100187620522
      ],
      [
        0.00017123669933949426,
        0.12578569934294137
      ],
      [
        0.0001716728468936779,
        0.08328381948619305
      ],
      [
        0.00017240755399550167,
        0.12003768930298975
      ],
      [
        0.00018105573849269696,
        0.05608672306865022
      ],
      [
        0.00018259634739925534,
        0.066644062428774
      ],
      [
        0.00019587052607755728,
        0.0561193341066731
      ],
      [
        0.0001989232700152499,
        0.06954723895250936
      ],
      [
        0.0002023289468406908,
        0.0957253254173338
      ],
      [
        0.0002052602559751704,
        0.07370424099008233
      ],
      [
        0.00021126663579140725,
        0.03851675328648222
      ],
      [
        0.00021953199807539514,
        0.04373590099642873
      ],
      [
        0.00024224188930488388,
        0.12369633383210991
      ],
      [
        0.0002585322078267893,
        0.0542601761547985
      ],
      [
        0.00025994063340240015,
        0.037893362184756064
      ],
      [
        0.00026035471116053754,
        0.03180417292439112
      ],
      [
        0.0002673125126357312,
        0.04958417760857022
      ],
      [
        0.00027521519914625037,
        0.048098299296498226
      ],
      [
        0.00027560926337483194,
        0.15691839716843484
      ],
      [
        0.00030538265173085666,
        0.0697439308629934
      ],
      [
        0.00033561349635113924,
        0.05088979490559117
      ],
      [
        0.0003359704082752102,
        0.04982540133793615
      ],
      [
        0.00034056399098769674,
        0.041432101469884706
      ],
      [
        0.0003416827716252735,
        0.08896206506566766
      ],
      [
        0.0003450372293995474,
        0.06504227339807282
      ],
      [
        0.00034584972122869706,
        0.0573040127302041
      ],
      [
        0.0003583102060749077,
        0.04292938941155929
      ],
      [
        0.0003600829130147587,
        0.062105806636888396
      ],
      [
        0.00036717556175808186,
        0.05788749103953705
      ],
      [
        0.0003906341578279737,
        0.041311683437167325
      ],
      [
        0.0003917348653734165,
        0.04776208411476546
      ],
      [
        0.00039347187042065856,
        0.07253097087747544
      ],
      [
        0.0003956826796895352,
        0.11648360992558082
      ],
      [
        0.0004079066919404073,
        0.07621459210243604
      ],
      [
        0.0004102019019772696,
        0.14690103139613106
      ],
      [
        0.00041038336694787514,
        0.09276843079017756
      ],
      [
        0.00041212774734827873,
        0.0658817883595475
      ],
      [
        0.0004266677401024155,
        0.07360484412735484
      ],
      [
        0.0004275135691385601,
        0.05316838844009908
      ],
      [
        0.0004286233939819195,
        0.047493080033139755
      ],
      [
        0.000434523748053417,
        0.042468327256983684
      ],
      [
        0.0004406423058590514,
        0.06177517795064583
      ],
      [
        0.00044211837973606727,
        0.0804729093330631
      ],
      [
        0.0004421570521697671,
        0.06068518935959825
      ],
      [
        0.00044626049803891954,
        0.06974045253743573
      ],
      [
        0.0004607729933183702,
        0.09893839702393355
      ],
      [
        0.0004623190136104349,
        0.045741101391286065
      ],
      [
        0.0004627511201298895,
        0.08713353716302663
      ],
      [
        0.0004676245425840331,
        0.1610325001933385
      ],
      [
        0.00047700856472543407,
        0.05702678159226101
      ],
      [
        0.0004869237206415189,
        0.056772836383061076
      ],
      [
        0.0004917473509229997,
        0.08820593900266734
      ],
      [
        0.0004926553915698961,
        0.08618667728076919
      ],
      [
        0.0004928795149321541,
        0.08331957484248657
      ],
      [
        0.0004946435974212404,
        0.047741972398436396
      ],
      [
        0.000501997519555264,
        0.07984118895524261
      ],
      [
        0.0005083835019293326,
        0.06784960322359741
      ],
      [
        0.0005138647554076003,
        0.0679587910065796
      ],
      [
        0.0005198534985972891,
        0.20859844026411642
      ],
      [
        0.0005213218627608818,
        0.08525699449789197
      ],
      [
        0.0005245150358710315,
        0.05131811712635681
      ],
      [
        0.0005343627366155013,
        0.07504060996870976
      ],
      [
        0.0005353769321598811,
        0.050112443643835526
      ],
      [
        0.0005543014017533876,
        0.0988790339285212
      ],
      [
        0.000564267680465913,
        0.08581800504513619
      ],
      [
        0.00056737685281677,
        0.07462149764546666
      ],
      [
        0.0005847264469846514,
        0.06393214839742238
      ],
      [
        0.0006093743860672296,
        0.08044552396449944
      ],
      [
        0.0006123479788546771,
        0.07488819187506124
      ],
      [
        0.0006145927791010308,
        0.1036451114960073
      ],
      [
        0.0006207172936119054,
        0.07185175707263625
      ],
      [
        0.000652139662229323,
        0.09646715728013078
      ],
      [
        0.000674637234970521,
        0.06673359035141857
      ],
      [
        0.0006845692451356022,
        0.09470620557067377
      ],
      [
        0.0007163362327453071,
        0.14475453740237754
      ],
      [
        0.0007241980564807737,
        0.11961696535733306
      ],
      [
        0.0007657111330011124,
        0.09684122972172797
      ],
      [
        0.0007706774631107693,
        0.337216942695098
      ],
      [
        0.000779644793426848,
        0.08254045139028676
      ],
      [
        0.0008350403628671343,
        0.08365394575836642
      ],
      [
        0.0008724941165567657,
        0.1816258825772555
      ],
      [
        0.0008739283471339565,
        0.06471565374825634
      ],
      [
        0.0008754777438159111,
        0.21510294418658304
      ],
      [
        0.0008931572924144038,
        0.08995030557131638
      ],
      [
        0.0008988587533479975,
        0.10587542935256049
      ],
      [
        0.0009096608768461301,
        0.1141699625104593
      ],
      [
        0.0009343767706588291,
        0.14867754640242006
      ],
      [
        0.0010024370241034641,
        0.09566239592678964
      ],
      [
        0.0010878062977646707,
        0.08243964936915897
      ],
      [
        0.0011963168767995525,
        0.17191799828803292
      ],
      [
        0.0012189070649188949,
        0.06688393981312402
      ],
      [
        0.0012540045638419484,
        0.14138184751366603
      ],
      [
        0.0012548831489461176,
        0.2806780243711273
      ],
      [
        0.0012594147808961953,
        0.08215755802166314
      ],
      [
        0.001277566440750888,
        0.17774770162456358
      ],
      [
        0.001362838891162288,
        0.12149741951452597
      ],
      [
        0.0013756277942252315,
        0.07935556098042677
      ],
      [
        0.0014105899778006359,
        0.12771218171352908
      ],
      [
        0.0015334483570639268,
        0.17398135373908494
      ],
      [
        0.0017028084216625938,
        0.16635941782381755
      ],
      [
        0.002024575751021218,
        0.16760490358137758
      ],
      [
        0.009327358032818256,
        0.31041856410471763
      ]
    ],
    "points_sha256": "9d5003caec1d9de13fd4bea251015f49fd218dd4de96c7890fbe25e8789add76"
  },
  "diagnostics1217": {
    "goalPool": {
      "step": 12200,
      "demos": 8,
      "windows": 116,
      "drawsPerWindow": 8,
      "dimensions": 12,
      "checkpointSHA256": "716f4ffe71da8d41980f261c2f83caaa3496661efe86e9d23515005f44b1a349",
      "archiveSHA256": "b22b06cb9e003092b004d7161a9e1faaf0fd2ede3f3e6332581694c51f3ce19a",
      "aggregation": "Compute within window, average within demo, give each demo equal weight.",
      "nearMassPct": 98.12350441,
      "nearTVPct": 0.6340313,
      "meanNorm": 128.4318021,
      "firstLastL2": 0.31161616,
      "relativeL2Pct": 0.24336564,
      "betweenWindowL2Pct": 8.48607035,
      "betweenWindowCosine": 0.9972229363,
      "noiseShift": 0.0208935118,
      "gateColumns": [
        "tanh(gate)",
        "mean added L2",
        "position 1 vs 32 added L2"
      ],
      "gates": [
        [
          0.0037342,
          0.479585,
          0.0011636
        ],
        [
          0.006253,
          0.803084,
          0.0019485
        ],
        [
          -0.0062333,
          0.80056,
          0.0019424
        ],
        [
          -0.0092047,
          1.182171,
          0.0028683
        ],
        [
          -0.0125359,
          1.610011,
          0.0039064
        ],
        [
          -0.0108362,
          1.391716,
          0.0033767
        ],
        [
          -0.0165098,
          2.120389,
          0.0051447
        ],
        [
          -0.0123868,
          1.590853,
          0.0038599
        ],
        [
          -0.0092221,
          1.184414,
          0.0028738
        ],
        [
          -0.0100649,
          1.292654,
          0.0031364
        ],
        [
          -0.0061522,
          0.790135,
          0.0019171
        ],
        [
          -0.0046239,
          0.593858,
          0.0014409
        ],
        [
          -0.0020412,
          0.262158,
          0.0006361
        ],
        [
          0.0001768,
          0.022709,
          5.51e-05
        ],
        [
          0.0027576,
          0.354165,
          0.0008593
        ],
        [
          0.0064241,
          0.825065,
          0.0020019
        ],
        [
          0.0064443,
          0.827651,
          0.0020081
        ],
        [
          0.0136182,
          1.749012,
          0.0042437
        ]
      ],
      "variants": {
        "native": {
          "shift": 0.0,
          "mae": 0.0912637071,
          "deltaMAE": 0.0,
          "demoBootstrap95": [
            0.0,
            0.0
          ]
        },
        "constant_080": {
          "shift": 0.0008086201,
          "mae": 0.0912604237,
          "deltaMAE": -3.2834e-06,
          "demoBootstrap95": [
            -5.1086e-06,
            -1.4837e-06
          ]
        },
        "constant_005": {
          "shift": 0.0008128554,
          "mae": 0.0912640897,
          "deltaMAE": 3.826e-07,
          "demoBootstrap95": [
            -2.4507e-06,
            3.1072e-06
          ]
        },
        "constant_160": {
          "shift": 0.0008130019,
          "mae": 0.0912603708,
          "deltaMAE": -3.3363e-06,
          "demoBootstrap95": [
            -5.872e-06,
            -7.68e-07
          ]
        },
        "reverse": {
          "shift": 0.0008124135,
          "mae": 0.0912596611,
          "deltaMAE": -4.0461e-06,
          "demoBootstrap95": [
            -6.6705e-06,
            -1.7411e-06
          ]
        },
        "no_pool": {
          "shift": 0.0070443357,
          "mae": 0.0923356181,
          "deltaMAE": 0.001071911,
          "demoBootstrap95": [
            0.000636923,
            0.0015023633
          ]
        }
      },
      "cosine": [
        [
          1.0,
          0.99999899408,
          0.99999896254,
          0.99999887893,
          0.99999874073,
          0.99999864588,
          0.99999858333,
          0.99999855311,
          0.99999847222,
          0.9999983424,
          0.99999830327,
          0.99999826509,
          0.9999981646,
          0.99999811889,
          0.99999804422,
          0.99999794824,
          0.99999787265,
          0.99999784084,
          0.99999777432,
          0.99999770467,
          0.99999768764,
          0.99999756116,
          0.99999754609,
          0.99999748706,
          0.99999740428,
          0.99999737011,
          0.99999729265,
          0.99999722734,
          0.99999718569,
          0.99999711949,
          0.99999708007,
          0.99999705273
        ],
        [
          0.99999899408,
          1.0,
          0.99999897352,
          0.99999894034,
          0.99999884045,
          0.99999870574,
          0.99999868952,
          0.99999863236,
          0.99999858088,
          0.99999845894,
          0.99999842204,
          0.999998348,
          0.99999831817,
          0.99999820463,
          0.9999981346,
          0.99999804472,
          0.99999801314,
          0.99999792805,
          0.99999786623,
          0.99999778016,
          0.99999775181,
          0.99999764509,
          0.99999760638,
          0.99999758707,
          0.99999747498,
          0.99999748566,
          0.99999739199,
          0.99999735975,
          0.99999726074,
          0.99999721262,
          0.99999717064,
          0.99999713787
        ],
        [
          0.99999896254,
          0.99999897352,
          1.0,
          0.99999904315,
          0.99999898168,
          0.99999889954,
          0.99999879718,
          0.9999987563,
          0.99999869858,
          0.9999985791,
          0.99999853884,
          0.99999844811,
          0.9999983533,
          0.99999829787,
          0.99999822421,
          0.99999815614,
          0.9999980882,
          0.99999805433,
          0.99999798632,
          0.99999787656,
          0.99999784575,
          0.9999977581,
          0.99999773835,
          0.99999767453,
          0.99999757995,
          0.9999975723,
          0.99999748327,
          0.99999742317,
          0.99999736955,
          0.99999729669,
          0.99999725135,
          0.99999722048
        ],
        [
          0.99999887893,
          0.99999894034,
          0.99999904315,
          1.0,
          0.99999908675,
          0.99999894813,
          0.99999888547,
          0.99999886179,
          0.9999987434,
          0.99999864369,
          0.99999863982,
          0.99999852065,
          0.99999847591,
          0.99999840816,
          0.9999983198,
          0.99999825908,
          0.99999817707,
          0.99999811457,
          0.99999804614,
          0.99999797591,
          0.99999793182,
          0.99999784378,
          0.99999781679,
          0.99999774742,
          0.99999766562,
          0.999997642,
          0.99999758061,
          0.99999750677,
          0.99999746454,
          0.99999738059,
          0.99999735361,
          0.99999729556
        ],
        [
          0.99999874073,
          0.99999884045,
          0.99999898168,
          0.99999908675,
          1.0,
          0.99999901621,
          0.99999898597,
          0.99999893554,
          0.99999885203,
          0.99999873708,
          0.99999872686,
          0.99999861775,
          0.99999850643,
          0.9999984824,
          0.99999838633,
          0.99999835254,
          0.9999983014,
          0.99999822327,
          0.9999981356,
          0.99999805055,
          0.99999804822,
          0.99999790086,
          0.99999792101,
          0.9999978637,
          0.99999774133,
          0.99999774747,
          0.99999768608,
          0.99999760839,
          0.99999755301,
          0.99999747838,
          0.99999742494,
          0.99999737755
        ],
        [
          0.99999864588,
          0.99999870574,
          0.99999889954,
          0.99999894813,
          0.99999901621,
          1.0,
          0.99999908494,
          0.99999909184,
          0.9999989854,
          0.99999886021,
          0.99999883437,
          0.99999873276,
          0.99999861992,
          0.99999858988,
          0.9999985125,
          0.99999846737,
          0.99999839513,
          0.99999835347,
          0.99999825081,
          0.99999817956,
          0.99999814221,
          0.99999801631,
          0.99999799432,
          0.99999794738,
          0.99999783321,
          0.99999782611,
          0.99999775979,
          0.99999768459,
          0.99999765127,
          0.99999755712,
          0.99999753099,
          0.99999748788
        ],
        [
          0.99999858333,
          0.99999868952,
          0.99999879718,
          0.99999888547,
          0.99999898597,
          0.99999908494,
          1.0,
          0.99999908407,
          0.99999903,
          0.99999896487,
          0.99999893247,
          0.99999881359,
          0.99999871452,
          0.99999871218,
          0.99999860798,
          0.99999849424,
          0.99999843888,
          0.99999838423,
          0.99999833863,
          0.99999823623,
          0.99999817001,
          0.99999809859,
          0.99999807554,
          0.9999980457,
          0.99999792261,
          0.99999790979,
          0.99999784511,
          0.99999778183,
          0.99999771819,
          0.99999762903,
          0.99999761152,
          0.99999753196
        ],
        [
          0.99999855311,
          0.99999863236,
          0.9999987563,
          0.99999886179,
          0.99999893554,
          0.99999909184,
          0.99999908407,
          1.0,
          0.99999906293,
          0.99999895101,
          0.99999889763,
          0.99999883813,
          0.99999875252,
          0.99999872404,
          0.99999859434,
          0.99999855453,
          0.99999848556,
          0.99999844688,
          0.99999832821,
          0.99999829169,
          0.99999822036,
          0.99999813469,
          0.99999808591,
          0.9999980586,
          0.99999795913,
          0.99999795909,
          0.99999784173,
          0.99999780032,
          0.99999775218,
          0.99999766754,
          0.99999760519,
          0.99999757862
        ],
        [
          0.99999847222,
          0.99999858088,
          0.99999869858,
          0.9999987434,
          0.99999885203,
          0.9999989854,
          0.99999903,
          0.99999906293,
          1.0,
          0.99999907024,
          0.99999901739,
          0.99999893952,
          0.99999881963,
          0.99999877083,
          0.99999868917,
          0.99999864146,
          0.99999858335,
          0.99999851265,
          0.99999841457,
          0.99999831999,
          0.99999827458,
          0.99999820038,
          0.99999816018,
          0.99999813184,
          0.99999801228,
          0.99999800986,
          0.99999792229,
          0.99999786439,
          0.99999780602,
          0.99999770201,
          0.99999766194,
          0.99999762524
        ],
        [
          0.9999983424,
          0.99999845894,
          0.9999985791,
          0.99999864369,
          0.99999873708,
          0.99999886021,
          0.99999896487,
          0.99999895101,
          0.99999907024,
          1.0,
          0.99999900132,
          0.99999905466,
          0.9999989138,
          0.99999890224,
          0.99999879934,
          0.99999874599,
          0.99999868937,
          0.99999863388,
          0.99999855066,
          0.99999846059,
          0.9999984102,
          0.99999829538,
          0.99999832191,
          0.99999825878,
          0.99999817014,
          0.99999815881,
          0.99999806989,
          0.9999980066,
          0.99999795106,
          0.99999784883,
          0.99999781393,
          0.99999776119
        ],
        [
          0.99999830327,
          0.99999842204,
          0.99999853884,
          0.99999863982,
          0.99999872686,
          0.99999883437,
          0.99999893247,
          0.99999889763,
          0.99999901739,
          0.99999900132,
          1.0,
          0.99999904342,
          0.99999901965,
          0.99999892396,
          0.99999884394,
          0.99999880519,
          0.9999987772,
          0.99999867218,
          0.99999858147,
          0.99999854051,
          0.99999848369,
          0.99999835401,
          0.99999834328,
          0.99999832626,
          0.99999821653,
          0.99999816526,
          0.9999981083,
          0.99999804519,
          0.99999797592,
          0.99999788525,
          0.99999782939,
          0.99999777452
        ],
        [
          0.99999826509,
          0.999998348,
          0.99999844811,
          0.99999852065,
          0.99999861775,
          0.99999873276,
          0.99999881359,
          0.99999883813,
          0.99999893952,
          0.99999905466,
          0.99999904342,
          1.0,
          0.99999909683,
          0.99999900142,
          0.99999894897,
          0.99999890729,
          0.99999880983,
          0.99999875456,
          0.99999862882,
          0.9999985978,
          0.99999852965,
          0.99999838302,
          0.99999841037,
          0.99999838196,
          0.9999982769,
          0.99999824238,
          0.9999981748,
          0.99999808524,
          0.99999800509,
          0.9999979201,
          0.99999790734,
          0.99999786659
        ],
        [
          0.9999981646,
          0.99999831817,
          0.9999983533,
          0.99999847591,
          0.99999850643,
          0.99999861992,
          0.99999871452,
          0.99999875252,
          0.99999881963,
          0.9999989138,
          0.99999901965,
          0.99999909683,
          1.0,
          0.99999909455,
          0.99999901013,
          0.99999895722,
          0.99999885463,
          0.9999988036,
          0.99999873629,
          0.99999867643,
          0.99999858138,
          0.99999850177,
          0.99999845638,
          0.99999850599,
          0.99999836802,
          0.99999831578,
          0.9999982103,
          0.99999819294,
          0.99999811489,
          0.99999803405,
          0.99999798893,
          0.9999979131
        ],
        [
          0.99999811889,
          0.99999820463,
          0.99999829787,
          0.99999840816,
          0.9999984824,
          0.99999858988,
          0.99999871218,
          0.99999872404,
          0.99999877083,
          0.99999890224,
          0.99999892396,
          0.99999900142,
          0.99999909455,
          1.0,
          0.99999904788,
          0.99999902386,
          0.99999890155,
          0.99999889301,
          0.9999988246,
          0.99999873431,
          0.99999866863,
          0.99999857772,
          0.99999857561,
          0.99999852445,
          0.99999844026,
          0.99999838404,
          0.99999831797,
          0.99999824569,
          0.99999818461,
          0.99999809098,
          0.9999980592,
          0.99999801862
        ],
        [
          0.99999804422,
          0.9999981346,
          0.99999822421,
          0.9999983198,
          0.99999838633,
          0.9999985125,
          0.99999860798,
          0.99999859434,
          0.99999868917,
          0.99999879934,
          0.99999884394,
          0.99999894897,
          0.99999901013,
          0.99999904788,
          1.0,
          0.99999909856,
          0.99999900784,
          0.9999989486,
          0.99999882599,
          0.99999879997,
          0.99999871583,
          0.99999860955,
          0.99999858811,
          0.99999857882,
          0.99999847104,
          0.99999840768,
          0.99999837885,
          0.99999827097,
          0.99999823142,
          0.99999815433,
          0.99999812772,
          0.99999805119
        ],
        [
          0.99999794824,
          0.99999804472,
          0.99999815614,
          0.99999825908,
          0.99999835254,
          0.99999846737,
          0.99999849424,
          0.99999855453,
          0.99999864146,
          0.99999874599,
          0.99999880519,
          0.99999890729,
          0.99999895722,
          0.99999902386,
          0.99999909856,
          1.0,
          0.99999900624,
          0.99999896042,
          0.9999988767,
          0.99999888952,
          0.99999881374,
          0.99999869616,
          0.99999865747,
          0.99999863582,
          0.99999854406,
          0.99999849102,
          0.9999984022,
          0.99999834272,
          0.99999827397,
          0.9999982096,
          0.99999817801,
          0.99999810153
        ],
        [
          0.99999787265,
          0.99999801314,
          0.9999980882,
          0.99999817707,
          0.9999983014,
          0.99999839513,
          0.99999843888,
          0.99999848556,
          0.99999858335,
          0.99999868937,
          0.9999987772,
          0.99999880983,
          0.99999885463,
          0.99999890155,
          0.99999900784,
          0.99999900624,
          1.0,
          0.99999908589,
          0.99999897101,
          0.99999888771,
          0.99999890078,
          0.99999874678,
          0.99999875022,
          0.99999868552,
          0.99999856028,
          0.99999857619,
          0.99999849308,
          0.99999844046,
          0.99999835585,
          0.99999827723,
          0.99999822441,
          0.99999816509
        ],
        [
          0.99999784084,
          0.99999792805,
          0.99999805433,
          0.99999811457,
          0.99999822327,
          0.99999835347,
          0.99999838423,
          0.99999844688,
          0.99999851265,
          0.99999863388,
          0.99999867218,
          0.99999875456,
          0.9999988036,
          0.99999889301,
          0.9999989486,
          0.99999896042,
          0.99999908589,
          1.0,
          0.99999907235,
          0.99999897956,
          0.99999896557,
          0.99999882684,
          0.99999888166,
          0.99999878687,
          0.99999867494,
          0.99999867693,
          0.99999858924,
          0.99999853729,
          0.99999845316,
          0.99999838225,
          0.99999832427,
          0.99999829102
        ],
        [
          0.99999777432,
          0.99999786623,
          0.99999798632,
          0.99999804614,
          0.9999981356,
          0.99999825081,
          0.99999833863,
          0.99999832821,
          0.99999841457,
          0.99999855066,
          0.99999858147,
          0.99999862882,
          0.99999873629,
          0.9999988246,
          0.99999882599,
          0.9999988767,
          0.99999897101,
          0.99999907235,
          1.0,
          0.99999897894,
          0.99999895712,
          0.99999882691,
          0.99999888472,
          0.99999880382,
          0.99999870599,
          0.99999871233,
          0.99999860127,
          0.99999856526,
          0.99999851324,
          0.99999844084,
          0.99999838103,
          0.99999834695
        ],
        [
          0.99999770467,
          0.99999778016,
          0.99999787656,
          0.99999797591,
          0.99999805055,
          0.99999817956,
          0.99999823623,
          0.99999829169,
          0.99999831999,
          0.99999846059,
          0.99999854051,
          0.9999985978,
          0.99999867643,
          0.99999873431,
          0.99999879997,
          0.99999888952,
          0.99999888771,
          0.99999897956,
          0.99999897894,
          1.0,
          0.9999990956,
          0.99999893337,
          0.99999893364,
          0.99999888091,
          0.99999884388,
          0.9999987998,
          0.99999864668,
          0.99999860395,
          0.99999857526,
          0.99999844823,
          0.99999846296,
          0.99999836184
        ],
        [
          0.99999768764,
          0.99999775181,
          0.99999784575,
          0.99999793182,
          0.99999804822,
          0.99999814221,
          0.99999817001,
          0.99999822036,
          0.99999827458,
          0.9999984102,
          0.99999848369,
          0.99999852965,
          0.99999858138,
          0.99999866863,
          0.99999871583,
          0.99999881374,
          0.99999890078,
          0.99999896557,
          0.99999895712,
          0.9999990956,
          1.0,
          0.99999908008,
          0.99999908784,
          0.99999901931,
          0.99999889182,
          0.99999891221,
          0.9999987891,
          0.9999987198,
          0.99999868956,
          0.99999859832,
          0.99999856622,
          0.99999852778
        ],
        [
          0.99999756116,
          0.99999764509,
          0.9999977581,
          0.99999784378,
          0.99999790086,
          0.99999801631,
          0.99999809859,
          0.99999813469,
          0.99999820038,
          0.99999829538,
          0.99999835401,
          0.99999838302,
          0.99999850177,
          0.99999857772,
          0.99999860955,
          0.99999869616,
          0.99999874678,
          0.99999882684,
          0.99999882691,
          0.99999893337,
          0.99999908008,
          1.0,
          0.9999990745,
          0.99999900123,
          0.99999890054,
          0.99999893044,
          0.99999885133,
          0.99999879057,
          0.99999875921,
          0.99999868377,
          0.99999862467,
          0.99999856799
        ],
        [
          0.99999754609,
          0.99999760638,
          0.99999773835,
          0.99999781679,
          0.99999792101,
          0.99999799432,
          0.99999807554,
          0.99999808591,
          0.99999816018,
          0.99999832191,
          0.99999834328,
          0.99999841037,
          0.99999845638,
          0.99999857561,
          0.99999858811,
          0.99999865747,
          0.99999875022,
          0.99999888166,
          0.99999888472,
          0.99999893364,
          0.99999908784,
          0.9999990745,
          1.0,
          0.99999911003,
          0.99999900645,
          0.99999896415,
          0.99999888704,
          0.99999882425,
          0.99999881996,
          0.99999869316,
          0.99999866015,
          0.99999861153
        ],
        [
          0.99999748706,
          0.99999758707,
          0.99999767453,
          0.99999774742,
          0.9999978637,
          0.99999794738,
          0.9999980457,
          0.9999980586,
          0.99999813184,
          0.99999825878,
          0.99999832626,
          0.99999838196,
          0.99999850599,
          0.99999852445,
          0.99999857882,
          0.99999863582,
          0.99999868552,
          0.99999878687,
          0.99999880382,
          0.99999888091,
          0.99999901931,
          0.99999900123,
          0.99999911003,
          1.0,
          0.99999906891,
          0.99999902998,
          0.99999895661,
          0.99999892191,
          0.99999885522,
          0.99999874731,
          0.99999873937,
          0.99999863398
        ],
        [
          0.99999740428,
          0.99999747498,
          0.99999757995,
          0.99999766562,
          0.99999774133,
          0.99999783321,
          0.99999792261,
          0.99999795913,
          0.99999801228,
          0.99999817014,
          0.99999821653,
          0.9999982769,
          0.99999836802,
          0.99999844026,
          0.99999847104,
          0.99999854406,
          0.99999856028,
          0.99999867494,
          0.99999870599,
          0.99999884388,
          0.99999889182,
          0.99999890054,
          0.99999900645,
          0.99999906891,
          1.0,
          0.99999906152,
          0.99999903765,
          0.99999901661,
          0.99999892476,
          0.9999988415,
          0.99999882136,
          0.99999873536
        ],
        [
          0.99999737011,
          0.99999748566,
          0.9999975723,
          0.999997642,
          0.99999774747,
          0.99999782611,
          0.99999790979,
          0.99999795909,
          0.99999800986,
          0.99999815881,
          0.99999816526,
          0.99999824238,
          0.99999831578,
          0.99999838404,
          0.99999840768,
          0.99999849102,
          0.99999857619,
          0.99999867693,
          0.99999871233,
          0.9999987998,
          0.99999891221,
          0.99999893044,
          0.99999896415,
          0.99999902998,
          0.99999906152,
          1.0,
          0.99999904515,
          0.99999903388,
          0.99999900764,
          0.99999893228,
          0.99999883868,
          0.99999879227
        ],
        [
          0.99999729265,
          0.99999739199,
          0.99999748327,
          0.99999758061,
          0.99999768608,
          0.99999775979,
          0.99999784511,
          0.99999784173,
          0.99999792229,
          0.99999806989,
          0.9999981083,
          0.9999981748,
          0.9999982103,
          0.99999831797,
          0.99999837885,
          0.9999984022,
          0.99999849308,
          0.99999858924,
          0.99999860127,
          0.99999864668,
          0.9999987891,
          0.99999885133,
          0.99999888704,
          0.99999895661,
          0.99999903765,
          0.99999904515,
          1.0,
          0.99999905391,
          0.99999902063,
          0.99999892113,
          0.9999988769,
          0.99999877217
        ],
        [
          0.99999722734,
          0.99999735975,
          0.99999742317,
          0.99999750677,
          0.99999760839,
          0.99999768459,
          0.99999778183,
          0.99999780032,
          0.99999786439,
          0.9999980066,
          0.99999804519,
          0.99999808524,
          0.99999819294,
          0.99999824569,
          0.99999827097,
          0.99999834272,
          0.99999844046,
          0.99999853729,
          0.99999856526,
          0.99999860395,
          0.9999987198,
          0.99999879057,
          0.99999882425,
          0.99999892191,
          0.99999901661,
          0.99999903388,
          0.99999905391,
          1.0,
          0.99999908923,
          0.99999903239,
          0.99999895442,
          0.99999891849
        ],
        [
          0.99999718569,
          0.99999726074,
          0.99999736955,
          0.99999746454,
          0.99999755301,
          0.99999765127,
          0.99999771819,
          0.99999775218,
          0.99999780602,
          0.99999795106,
          0.99999797592,
          0.99999800509,
          0.99999811489,
          0.99999818461,
          0.99999823142,
          0.99999827397,
          0.99999835585,
          0.99999845316,
          0.99999851324,
          0.99999857526,
          0.99999868956,
          0.99999875921,
          0.99999881996,
          0.99999885522,
          0.99999892476,
          0.99999900764,
          0.99999902063,
          0.99999908923,
          1.0,
          0.99999905159,
          0.99999901293,
          0.99999891382
        ],
        [
          0.99999711949,
          0.99999721262,
          0.99999729669,
          0.99999738059,
          0.99999747838,
          0.99999755712,
          0.99999762903,
          0.99999766754,
          0.99999770201,
          0.99999784883,
          0.99999788525,
          0.9999979201,
          0.99999803405,
          0.99999809098,
          0.99999815433,
          0.9999982096,
          0.99999827723,
          0.99999838225,
          0.99999844084,
          0.99999844823,
          0.99999859832,
          0.99999868377,
          0.99999869316,
          0.99999874731,
          0.9999988415,
          0.99999893228,
          0.99999892113,
          0.99999903239,
          0.99999905159,
          1.0,
          0.99999911282,
          0.9999989881
        ],
        [
          0.99999708007,
          0.99999717064,
          0.99999725135,
          0.99999735361,
          0.99999742494,
          0.99999753099,
          0.99999761152,
          0.99999760519,
          0.99999766194,
          0.99999781393,
          0.99999782939,
          0.99999790734,
          0.99999798893,
          0.9999980592,
          0.99999812772,
          0.99999817801,
          0.99999822441,
          0.99999832427,
          0.99999838103,
          0.99999846296,
          0.99999856622,
          0.99999862467,
          0.99999866015,
          0.99999873937,
          0.99999882136,
          0.99999883868,
          0.9999988769,
          0.99999895442,
          0.99999901293,
          0.99999911282,
          1.0,
          0.99999908037
        ],
        [
          0.99999705273,
          0.99999713787,
          0.99999722048,
          0.99999729556,
          0.99999737755,
          0.99999748788,
          0.99999753196,
          0.99999757862,
          0.99999762524,
          0.99999776119,
          0.99999777452,
          0.99999786659,
          0.9999979131,
          0.99999801862,
          0.99999805119,
          0.99999810153,
          0.99999816509,
          0.99999829102,
          0.99999834695,
          0.99999836184,
          0.99999852778,
          0.99999856799,
          0.99999861153,
          0.99999863398,
          0.99999873536,
          0.99999879227,
          0.99999877217,
          0.99999891849,
          0.99999891382,
          0.9999989881,
          0.99999908037,
          1.0
        ]
      ]
    },
    "prefix": {
      "step": 12000,
      "source": "assets/joint-attention-12k.js",
      "route": "both",
      "metric": "Mean absolute change of normalized actions, holding window and noise fixed. Average windows within demonstration and then demonstrations equally.",
      "horizons": [
        0.4,
        0.8,
        1.6
      ],
      "demos": 8,
      "windows": 116,
      "pairs": 928,
      "byPosition": [
        [
          0.002175438197,
          0.002430456767,
          0.002779050016,
          0.003024015063,
          0.003363331415,
          0.003751413134,
          0.004047517207,
          0.004321269883,
          0.004532581145,
          0.004690252418,
          0.004806800637,
          0.004887842118,
          0.004998936943,
          0.005077971608,
          0.005155345843,
          0.005196967206,
          0.005267440106,
          0.005255613105,
          0.005250767017,
          0.005209825751,
          0.005198407008,
          0.005235028037,
          0.005256532046,
          0.005222939108,
          0.005187815448,
          0.005131017509,
          0.00515528157,
          0.005257586719,
          0.00540315456,
          0.005616033318,
          0.005847807938,
          0.005999533901
        ],
        [
          0.001898213492,
          0.002085915728,
          0.00248247392,
          0.002746383486,
          0.003031304099,
          0.003355837519,
          0.003738561302,
          0.003982800077,
          0.004263930222,
          0.004465813124,
          0.004595962511,
          0.004806832202,
          0.004952035141,
          0.005101199326,
          0.005218871731,
          0.005292890505,
          0.005377099322,
          0.005421529828,
          0.005440697728,
          0.005493493959,
          0.005548516453,
          0.005552542752,
          0.005677284549,
          0.005733207462,
          0.005738588171,
          0.005777149125,
          0.005752212573,
          0.005755991346,
          0.005769578105,
          0.005900171054,
          0.006098080172,
          0.006202718921
        ],
        [
          0.001166038378,
          0.001193312768,
          0.001274470529,
          0.001348900125,
          0.001423285599,
          0.001555554393,
          0.001668163101,
          0.001734858732,
          0.001784239877,
          0.001875947255,
          0.001966947454,
          0.0020987651,
          0.002261675027,
          0.002376667116,
          0.002520884455,
          0.002646929412,
          0.00276134747,
          0.002887240688,
          0.003035570374,
          0.003145626979,
          0.003310854863,
          0.003513574434,
          0.003685525654,
          0.003896111149,
          0.004145406734,
          0.004378882749,
          0.004636232975,
          0.004889396382,
          0.00502336394,
          0.005166077283,
          0.005275711436,
          0.005433946601
        ]
      ]
    },
    "training": {
      "step": 12200,
      "trainable": 3942955461,
      "frozenLAM": 725095008,
      "countedOnce": 4668050469,
      "gpus": 4,
      "device": "RTX 4090, 48 GiB",
      "format": "FSDP FULL_SHARD, BF16 autocast",
      "globalBatch": 64,
      "startLogStep": 12001,
      "endLogStep": 12200,
      "elapsedSeconds": 4808.44,
      "maxMainRankAllocatedGiB": 30.76,
      "scope": "Approximate size by trainable counts + frozen LAM. Tied embedding counted once. Training time is between two logged steps, not time from scratch or inference cost."
    }
  }
};
