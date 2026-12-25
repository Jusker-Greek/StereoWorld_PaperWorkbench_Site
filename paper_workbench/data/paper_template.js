window.PAPER_WORKBENCH_DATA = {
  version: "0.1",
  title: "Stereo-XFactor 论文填空母版",
  sections: [
    { id: "intro", number: "01", title: "Introduction", subtitle: "研究背景、缺口与贡献边界", paragraphs: [
      { id: "intro-p1", title: "背景：为什么这个问题重要", purpose: "建立任务背景，不提前声称方法有效。", slots: [
        { id: "intro-p1-s1", label: "第一句 · 领域背景", question: "这一句要把读者带到什么问题？", options: [
          { id: "a", text: "从图像学习三维结构和相机运动是计算机视觉中的核心问题。", note: "稳健、宽泛，适合开头。", corpus: "corpus-001" },
          { id: "b", text: "从图像中恢复场景几何和相机运动，是理解动态视觉观测的重要基础。", note: "更强调几何与运动。", corpus: "corpus-002" },
          { id: "c", text: "给定有限的图像观测，模型需要同时解释场景结构、视角变化和相机运动。", note: "直接进入建模问题。", corpus: "corpus-003" }
        ]},
        { id: "intro-p1-s2", label: "第二句 · 已有路线", question: "已有方法通常依靠什么监督？", options: [
          { id: "a", text: "自监督方法通常利用相邻帧或多视图之间的重建一致性提供训练信号。", note: "适合承接背景。", corpus: "corpus-004" },
          { id: "b", text: "一条常见路线是通过视图合成，将深度、位姿和图像重建耦合到同一训练目标中。", note: "强调任务耦合。", corpus: "corpus-005" }
        ]}
      ]},
      { id: "intro-p2", title: "缺口：为什么双目还值得研究", purpose: "把双目、尺度和表示可读出性连接起来。", slots: [
        { id: "intro-p2-s1", label: "第一句 · 单目缺口", question: "你希望突出尺度、几何还是泛化？", options: [
          { id: "a", text: "然而，单目表示中的深度和位移通常具有尺度歧义，预测值的物理单位需要单独验证。", note: "突出 metric scale。", corpus: "corpus-006" },
          { id: "b", text: "然而，较低的重建误差并不必然意味着模型学到了正确的相机运动。", note: "突出目标错位。", corpus: "corpus-007" }
        ]},
        { id: "intro-p2-s2", label: "第二句 · 双目动机", question: "双目观测可能提供什么？", options: [
          { id: "a", text: "双目观测提供了已知基线和左右视图关系，因此可能为共同尺度和几何一致性提供额外线索。", note: "保留可能性，不预认结论。", corpus: "corpus-008" },
          { id: "b", text: "我们将双目约束视为一种可检验的几何归纳偏置，而不是预先成立的性能假设。", note: "适合严谨论文。", corpus: "corpus-009" }
        ]}
      ]},
      { id: "intro-p3", title: "研究问题与贡献", purpose: "列出论文真正回答的问题。", slots: [
        { id: "intro-p3-s1", label: "研究问题句", question: "用一句话概括六个问题。", options: [
          { id: "a", text: "本文检验双目训练是否能够改善位姿表示，同时保持重建质量，并在跨来源评价中呈现稳定的学习动态。", note: "适合总括句。", corpus: "corpus-010" },
          { id: "b", text: "我们分别考察标准位姿指标、probe 鲁棒性、NVS 质量、相机轨迹、表示诊断和学习动态。", note: "适合引出问题列表。", corpus: "corpus-011" }
        ]}
      ]}
    ]},
    { id: "method", number: "02", title: "Method", subtitle: "Baseline、主线配方与训练/评价分工", paragraphs: [
      { id: "method-p1", title: "Baseline 与主线", purpose: "固定方法身份，避免历史变体混用。", slots: [
        { id: "method-p1-s1", label: "Baseline 定义", question: "如何介绍基础模型？", options: [
          { id: "a", text: "我们以 XFactor 的多视图重建模型作为基础架构，由 Pose Encoder、内容表示和渲染模块组成。", note: "结构性定义。", corpus: "corpus-012" },
          { id: "b", text: "给定多视图 context，模型预测目标视图的图像，并通过重建误差学习隐式位姿表示。", note: "从输入输出定义。", corpus: "corpus-013" }
        ]},
        { id: "method-p1-s2", label: "Mainline V1 定义", question: "如何写固定主线？", options: [
          { id: "a", text: "本文的主线配置为 MAINLINE_V1_20261130，在基础双目 C0 上加入 Balance 采样和一次 GATE FiLM，并保留 E=0.1 的一致性项。", note: "当前项目固定版本。", source: "../docs/research_logs/cpal_2027_20261108/EXECUTION_ALIGNMENT_RULES.zh-CN.md" },
          { id: "b", text: "主线只改变已登记的双目采样、时间条件化和一致性权重，其余训练与评价条件保持不变。", note: "适合后续归因。" }
        ]}
      ]},
      { id: "method-p2", title: "主模型训练与冻结 probe", purpose: "明确什么是主模型能力，什么是监督读出。", slots: [
        { id: "method-p2-s1", label: "训练/评价分工", question: "GT pose 在哪里使用？", options: [
          { id: "a", text: "主模型只通过图像重建相关信号进行自监督训练，训练完成后冻结主模型并单独拟合 pose probe。", note: "最清晰的分工句。", corpus: "corpus-014" },
          { id: "b", text: "GT pose 只用于冻结表征后的监督读出，不参与主模型参数更新。", note: "适合放在段落末尾。", corpus: "corpus-015" }
        ]}
      ]}
    ]},
    { id: "experiments", number: "03", title: "Experiments", subtitle: "数据、比较条件、指标和证据等级", paragraphs: [
      { id: "exp-p1", title: "数据与比较协议", purpose: "让读者知道每个数字来自什么条件。", slots: [
        { id: "exp-p1-s1", label: "数据集句", question: "如何介绍训练池和验证场景？", options: [
          { id: "a", text: "我们在 TartanAir-v2、TartanGround 和 VKITTI2 上进行训练与验证，并按物理场景划分验证集合。", note: "简洁版。", corpus: "corpus-016" },
          { id: "b", text: "训练和验证按场景隔离，验证结果使用来源内的 scene-macro 归约，以避免窗口数量主导总体分数。", note: "强调归约。", corpus: "corpus-017" }
        ]},
        { id: "exp-p1-s2", label: "预算句", question: "如何防止混合预算被误读？", options: [
          { id: "a", text: "我们分别记录主训练步数、probe 拟合步数和实际 GPU 时间，三者不合并为单一预算。", note: "协议句。", corpus: "corpus-018" },
          { id: "b", text: "只有满足相同主训练预算、初始化和评价协议的比较，才用于支持正式的性能归因。", note: "适合主结果前。", corpus: "corpus-019" }
        ]}
      ]}
    ]},
    { id: "results", number: "04", title: "Results", subtitle: "六个问题的结果段落和限制句", paragraphs: [
      { id: "res-p1", title: "Q1 · 标准位姿指标", purpose: "报告匹配比较，不把阶段结果写成最终胜负。", slots: [
        { id: "res-p1-s1", label: "结果句", question: "填入数据集、指标和数值。", options: [
          { id: "a", text: "在 [数据集]、[主训练预算] 和 [probe 协议] 保持一致时，[方法] 的 [指标] 为 [数值]，相对 [对照] 变化 [Δ]。", note: "通用结果槽位。" },
          { id: "b", text: "该结果支持 [有限结论]，但不能单独证明 [更广泛主张]。", note: "结果+边界槽位。" }
        ]}
      ]},
      { id: "res-p2", title: "Q2 · normalization", purpose: "把 probe 鲁棒性和主模型表示分开。", slots: [
        { id: "res-p2-s1", label: "观察句", question: "描述去掉 normalization 后的变化。", options: [
          { id: "a", text: "去掉 normalization 后，[方法] 在 [来源] 上的 [指标] 变化为 [数值]，与 [对照] 相比呈现 [更小/更大/不一致] 的变化幅度。", note: "保留数值槽位。" },
          { id: "b", text: "这一结果说明 probe 协议具有 [鲁棒性/敏感性]，但还不足以证明主模型表示本身得到改善。", note: "防止过度归因。" }
        ]}
      ]},
      { id: "res-p3", title: "Q3–Q6 · 诊断结果", purpose: "给出可核的阶段观察和明确限制。", slots: [
        { id: "res-p3-s1", label: "轨迹句", question: "如何写轨迹图而不扩大范围？", options: [
          { id: "a", text: "在 [选样规则] 下，预测轨迹表现出 [位移压缩/方向一致/局部高估]，但该现象的上游原因仍未确定。", note: "适合 Q4。", corpus: "corpus-020" },
          { id: "b", text: "轨迹平滑性本身不能确定位姿准确性，因此我们将该图作为诊断而非独立性能证明。", note: "适合 Q4/Q5。", corpus: "corpus-021" }
        ]},
        { id: "res-p3-s2", label: "学习动态句", question: "如何写保存点曲线？", options: [
          { id: "a", text: "在已测保存点中，[方法] 于主 [step] 达到 [对照] 的实测终点，但充分收敛和 GPU 时间效率仍未测定。", note: "适合 Q6。", corpus: "corpus-022" },
          { id: "b", text: "该结果描述已测训练动态，不能直接推出普遍的收敛优势。", note: "限制句。", corpus: "corpus-023" }
        ]}
      ]}
    ]},
    { id: "discussion", number: "05", title: "Discussion & Limitations", subtitle: "正向、负向和开放问题", paragraphs: [
      { id: "disc-p1", title: "如何解释混合结果", purpose: "保留来源差异和负结果，避免只写最好的一格。", slots: [
        { id: "disc-p1-s1", label: "讨论句", question: "如何把正向和回退放在同一段？", options: [
          { id: "a", text: "双目主线在部分来源和指标上出现改善，同时在距离误差、重建质量或轨迹尺度上保留回退。", note: "总括正负结果。", corpus: "corpus-024" },
          { id: "b", text: "结果随来源、保存点和评价协议变化，说明单一指标不能概括该表示的全部几何性质。", note: "强调异质性。", corpus: "corpus-025" }
        ]},
        { id: "disc-p1-s2", label: "限制句", question: "如何说明当前论文还不能声称什么？", options: [
          { id: "a", text: "由于部分比较仍处于阶段预算，当前结果应被解释为有范围的观察，而不是统一预算下的最终胜负。", note: "当前项目最重要的限制句。", corpus: "corpus-026" },
          { id: "b", text: "我们保留该负结果，因为它有助于区分 [解释A] 与 [解释B]。", note: "适合查因段落。", corpus: "corpus-027" }
        ]}
      ]}
    ]}
  ],
  corpus: [
    { id: "corpus-001", text: "Learning to predict scene depth and camera motion from RGB inputs only is a challenging task.", translation: "从 RGB 输入学习场景深度和相机运动是一个具有挑战性的任务。", topic: "研究背景", paper: "UnDeepVO", year: "2019", url: "https://arxiv.org/abs/1909.13163", usage: "Introduction 开头" },
    { id: "corpus-002", text: "Understanding the 3D structure of a scene and the motion of the camera from images is a fundamental problem in computer vision.", translation: "从图像理解场景三维结构和相机运动是计算机视觉中的基础问题。", topic: "研究背景", paper: "Paper-style seed", year: "", url: "", usage: "Introduction 开头" },
    { id: "corpus-003", text: "Given a limited set of image observations, a model must explain scene structure, viewpoint changes, and camera motion jointly.", translation: "给定有限图像观测，模型需要联合解释场景结构、视角变化和相机运动。", topic: "问题定义", paper: "Paper-style seed", year: "", url: "", usage: "Problem setup" },
    { id: "corpus-004", text: "Self-supervised methods commonly exploit reconstruction consistency across adjacent frames or multiple views as a training signal.", translation: "自监督方法通常利用相邻帧或多视图之间的重建一致性作为训练信号。", topic: "自监督", paper: "Paper-style seed", year: "", url: "", usage: "Introduction" },
    { id: "corpus-005", text: "We jointly train depth and camera pose estimation networks by using view synthesis as the supervisory signal.", translation: "我们使用视图合成作为监督信号，联合训练深度和相机位姿网络。", topic: "自监督", paper: "SfM-Learner", year: "2017", url: "https://arxiv.org/abs/1704.07813", usage: "Method" },
    { id: "corpus-006", text: "Both monocular depth and ego-motion estimates are inherently scale ambiguous.", translation: "单目深度和自运动估计都具有内在的尺度歧义。", topic: "尺度", paper: "PackNet-SfM", year: "2020", url: "https://openaccess.thecvf.com/content_CVPR_2020/papers/Guizilini_3D_Packing_for_Self-Supervised_Monocular_Depth_Estimation_CVPR_2020_paper.pdf", usage: "Motivation" },
    { id: "corpus-007", text: "A lower reconstruction error does not necessarily imply that the model has learned accurate camera motion.", translation: "更低的重建误差不一定意味着模型学到了准确的相机运动。", topic: "目标错位", paper: "Paper-style seed", year: "", url: "", usage: "Motivation" },
    { id: "corpus-008", text: "Stereo observations provide a known baseline and a left-right relation that can supply additional geometric cues.", translation: "双目观测提供已知基线和左右关系，可以提供额外几何线索。", topic: "双目", paper: "Paper-style seed", year: "", url: "", usage: "Motivation" },
    { id: "corpus-009", text: "We treat the stereo constraint as a testable geometric inductive bias rather than an assumption of improved performance.", translation: "我们把双目约束视为可检验的几何归纳偏置，而不是性能提升的先验假设。", topic: "研究边界", paper: "Paper-style seed", year: "", url: "", usage: "Motivation" },
    { id: "corpus-010", text: "We examine whether stereo training improves pose representations while preserving reconstruction quality and stable learning dynamics across sources.", translation: "我们检验双目训练是否改善位姿表示，同时保持重建质量并在不同来源上呈现稳定学习动态。", topic: "研究问题", paper: "Paper-style seed", year: "", url: "", usage: "Introduction" },
    { id: "corpus-011", text: "We separately study benchmark pose accuracy, probe robustness, novel-view synthesis, trajectory geometry, representation diagnostics, and learning dynamics.", translation: "我们分别研究标准位姿精度、probe 鲁棒性、新视角合成、轨迹几何、表示诊断和学习动态。", topic: "研究问题", paper: "Paper-style seed", year: "", url: "", usage: "Introduction" },
    { id: "corpus-012", text: "Our baseline consists of a pose encoder, a content representation, and a rendering module.", translation: "我们的基础模型由位姿编码器、内容表示和渲染模块组成。", topic: "模型定义", paper: "Paper-style seed", year: "", url: "", usage: "Method" },
    { id: "corpus-013", text: "Given multiple context views, the model predicts a target image and learns an implicit pose representation through reconstruction.", translation: "给定多个 context 视图，模型预测目标图像并通过重建学习隐式位姿表示。", topic: "模型定义", paper: "Paper-style seed", year: "", url: "", usage: "Method" },
    { id: "corpus-014", text: "The main model is trained only with image-based reconstruction signals, after which the backbone is frozen and a pose probe is fitted independently.", translation: "主模型只用图像重建信号训练，之后冻结骨干并独立拟合 pose probe。", topic: "训练与评价", paper: "Paper-style seed", year: "", url: "", usage: "Method" },
    { id: "corpus-015", text: "Ground-truth pose is used only for supervised readout from the frozen representation and does not update the main model.", translation: "GT pose 只用于冻结表示的监督读出，不更新主模型。", topic: "训练与评价", paper: "Paper-style seed", year: "", url: "", usage: "Method" },
    { id: "corpus-016", text: "We train and evaluate on TartanAir-v2, TartanGround, and VKITTI2, with validation splits defined by physical scenes.", translation: "我们在三个数据集上训练和评测，并按物理场景划分验证集。", topic: "实验设置", paper: "Paper-style seed", year: "", url: "", usage: "Experiments" },
    { id: "corpus-017", text: "Scene-macro aggregation prevents the number of windows from dominating the overall score.", translation: "scene-macro 归约避免窗口数量主导总体分数。", topic: "实验设置", paper: "Paper-style seed", year: "", url: "", usage: "Experiments" },
    { id: "corpus-018", text: "We report main-training steps, probe-fitting steps, and GPU time separately rather than collapsing them into a single budget.", translation: "我们分别报告主训练步数、probe 拟合步数和 GPU 时间。", topic: "实验设置", paper: "Paper-style seed", year: "", url: "", usage: "Experiments" },
    { id: "corpus-019", text: "Only comparisons with matched training budgets, initialization, and evaluation protocols are used for formal performance attribution.", translation: "只有训练预算、初始化和评价协议匹配的比较才用于正式性能归因。", topic: "实验边界", paper: "Paper-style seed", year: "", url: "", usage: "Experiments" },
    { id: "corpus-020", text: "In the selected long-motion windows, the predicted trajectories exhibit displacement compression, while the upstream cause remains unresolved.", translation: "在选定长运动窗口中，预测轨迹表现出位移压缩，上游原因仍未确定。", topic: "轨迹", paper: "Paper-style seed", year: "", url: "", usage: "Results Q4" },
    { id: "corpus-021", text: "Trajectory smoothness alone cannot establish pose accuracy, so we treat the visualization as a diagnostic rather than an independent performance measure.", translation: "轨迹平滑性本身不能确定位姿准确性，因此只把图作为诊断。", topic: "轨迹", paper: "Paper-style seed", year: "", url: "", usage: "Results Q4/Q5" },
    { id: "corpus-022", text: "At the measured checkpoints, the method reaches the baseline's measured endpoint at step [N], while full convergence and GPU-time efficiency remain unmeasured.", translation: "在已测保存点中，方法于 [N] 步达到 baseline 的实测终点，但充分收敛和 GPU 时间效率仍未测定。", topic: "学习动态", paper: "Paper-style seed", year: "", url: "", usage: "Results Q6" },
    { id: "corpus-023", text: "This observation describes the measured training dynamics and does not by itself establish a general convergence advantage.", translation: "该观察描述已测训练动态，不能单独推出普遍收敛优势。", topic: "学习动态", paper: "Paper-style seed", year: "", url: "", usage: "Results Q6" },
    { id: "corpus-024", text: "The stereo mainline improves some sources and metrics while retaining regressions in distance error, reconstruction quality, or trajectory scale.", translation: "双目主线在部分来源和指标上改善，同时在距离误差、重建质量或轨迹尺度上保留回退。", topic: "讨论", paper: "Paper-style seed", year: "", url: "", usage: "Discussion" },
    { id: "corpus-025", text: "The trend changes with the source, checkpoint, and evaluation protocol, indicating that no single metric summarizes all geometric properties of the representation.", translation: "趋势随来源、保存点和评价协议变化，单一指标不能概括表示的全部几何性质。", topic: "讨论", paper: "Paper-style seed", year: "", url: "", usage: "Discussion" },
    { id: "corpus-026", text: "Because some comparisons remain at interim budgets, these results should be interpreted as scoped observations rather than a final matched-budget ranking.", translation: "由于部分比较仍处于阶段预算，这些结果应被解释为有范围的观察，而不是统一预算下的最终排名。", topic: "限制", paper: "Paper-style seed", year: "", url: "", usage: "Discussion" },
    { id: "corpus-027", text: "We retain this negative result because it helps distinguish [explanation A] from [explanation B].", translation: "我们保留该负结果，因为它有助于区分 [解释A] 与 [解释B]。", topic: "限制", paper: "Paper-style seed", year: "", url: "", usage: "Discussion" }
  ]
};
