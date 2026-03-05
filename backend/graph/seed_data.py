# AISCAPE Knowledge Graph — Seed Data
# This is the domain knowledge encoded as graph relationships
# Format: Python dicts, will be loaded into Neo4j on first run

NODES = [
    # === EQUIPMENT VENDORS ===
    {"id": "asml", "label": "ASML", "type": "Equipment", "description": "Sole manufacturer of EUV lithography machines. Based in Veldhoven, Netherlands. No EUV = no advanced chips.", "tier": 1},
    {"id": "asml_highna", "label": "High-NA EUV", "type": "Equipment", "description": "ASML's next-gen EUV machine enabling sub-2nm chip manufacturing. Each machine costs ~$380M. Only a few shipped per year.", "tier": 1},
    {"id": "kla", "label": "KLA", "type": "Equipment", "description": "Wafer inspection and process control. Detects defects invisible to human eye. Higher yield = more chips per wafer = lower cost.", "tier": 1},
    {"id": "amat", "label": "Applied Materials (AMAT)", "type": "Equipment", "description": "Deposition, etch, and implant tools. Deposits the thin films that form transistors.", "tier": 1},
    {"id": "lam", "label": "Lam Research", "type": "Equipment", "description": "Etch and deposition tools. Works alongside AMAT in the fab process flow.", "tier": 1},

    # === FOUNDRIES ===
    {"id": "tsmc", "label": "TSMC", "type": "Foundry", "description": "World's largest contract chipmaker. Makes chips for NVIDIA, AMD, Apple, Qualcomm. Controls ~90% of advanced node production.", "tier": 2},
    {"id": "tsmc_n3", "label": "TSMC N3 Node", "type": "Process", "description": "TSMC's 3nm class process. Used for NVIDIA Blackwell, Apple M4. Requires EUV.", "tier": 2},
    {"id": "tsmc_n2", "label": "TSMC N2 Node", "type": "Process", "description": "TSMC's 2nm class process. Entering production 2025. Requires High-NA EUV.", "tier": 2},
    {"id": "tsmc_cowos", "label": "CoWoS Packaging", "type": "Infrastructure", "description": "TSMC's advanced packaging technology that bonds GPU die and HBM memory together. Separate capacity constraint from chip manufacturing.", "tier": 2},
    {"id": "samsung_foundry", "label": "Samsung Foundry", "type": "Foundry", "description": "Second largest foundry. Makes Qualcomm Snapdragon, some AMD chips. Competing with TSMC on advanced nodes.", "tier": 2},
    {"id": "intel_ifs", "label": "Intel Foundry (IFS)", "type": "Foundry", "description": "Intel's contract manufacturing arm. Struggling to compete with TSMC. Intel 18A node is make-or-break.", "tier": 2},

    # === MEMORY ===
    {"id": "hbm", "label": "HBM (High Bandwidth Memory)", "type": "Concept", "description": "Stacked memory dies mounted directly on GPU via Through-Silicon Vias. Provides massive memory bandwidth needed for LLM inference.", "tier": 2},
    {"id": "sk_hynix", "label": "SK Hynix", "type": "Memory", "description": "Leading HBM supplier. Dominant supplier for NVIDIA H100/H200/B200. Controls majority of HBM market.", "tier": 2},
    {"id": "micron", "label": "Micron", "type": "Memory", "description": "US-based memory maker. HBM3e supplier ramping up. Important for US supply chain independence.", "tier": 2},
    {"id": "samsung_memory", "label": "Samsung Memory", "type": "Memory", "description": "HBM supplier but lagging SK Hynix on qualification for NVIDIA. Strong in DRAM and NAND.", "tier": 2},
    {"id": "hbm3e", "label": "HBM3e", "type": "Memory", "description": "Current generation HBM used in NVIDIA Blackwell. 9.2TB/s bandwidth. Supply constrained.", "tier": 2},

    # === CHIP DESIGNERS ===
    {"id": "nvidia", "label": "NVIDIA", "type": "ChipDesigner", "description": "Dominant AI GPU maker. H100/H200/B200 power most AI training and inference workloads. ~80% AI chip market share.", "tier": 3},
    {"id": "nvidia_blackwell", "label": "NVIDIA Blackwell (B200)", "type": "Chip", "description": "Current gen NVIDIA GPU. 208B transistors. Fabbed at TSMC N3. Requires HBM3e. Used in NVIDIA GB200 NVL72 rack systems.", "tier": 3},
    {"id": "nvidia_hopper", "label": "NVIDIA Hopper (H100/H200)", "type": "Chip", "description": "Previous gen NVIDIA GPU. Still dominant in most deployed AI infrastructure. Fabbed at TSMC N4.", "tier": 3},
    {"id": "amd", "label": "AMD", "type": "ChipDesigner", "description": "NVIDIA's main GPU competitor. MI300X/MI325X targeting AI inference. ROCm software stack is catch-up to CUDA.", "tier": 3},
    {"id": "amd_mi300x", "label": "AMD MI300X", "type": "Chip", "description": "AMD's AI GPU. 192GB HBM3 integrated. Microsoft and Meta using as NVIDIA alternative.", "tier": 3},
    {"id": "cerebras", "label": "Cerebras", "type": "ChipDesigner", "description": "Makes wafer-scale chips (WSE-3). Entire wafer = one chip. Eliminates inter-chip communication bottleneck. Specializes in fast inference.", "tier": 3},
    {"id": "groq", "label": "Groq", "type": "ChipDesigner", "description": "Deterministic inference chip (LPU). Fixed latency, extremely fast token generation. Different architectural bet than GPU.", "tier": 3},
    {"id": "qualcomm", "label": "Qualcomm", "type": "ChipDesigner", "description": "Mobile/edge AI chips. Snapdragon for on-device inference. Important for AI at the edge, not data center.", "tier": 3},
    {"id": "intel_gaudi", "label": "Intel Gaudi 3", "type": "Chip", "description": "Intel's AI accelerator. Cheaper than NVIDIA H100. Microsoft and others testing as alternative.", "tier": 3},

    # === AI COMPANIES (Surface Layer) ===
    {"id": "openai", "label": "OpenAI", "type": "AICompany", "description": "Maker of GPT-4/GPT-5, ChatGPT. Largest single consumer of NVIDIA GPUs. Microsoft partnership.", "tier": 4},
    {"id": "anthropic", "label": "Anthropic", "type": "AICompany", "description": "Maker of Claude. Amazon partnership. AWS infrastructure. Safety-focused AI lab.", "tier": 4},
    {"id": "microsoft", "label": "Microsoft", "type": "AICompany", "description": "OpenAI partner. Azure AI infrastructure. Largest hyperscaler AI capex spender. Also using AMD MI300X.", "tier": 4},
    {"id": "google", "label": "Google / DeepMind", "type": "AICompany", "description": "Makes own TPU chips (vertically integrated). Gemini models. Also largest NVIDIA customer.", "tier": 4},
    {"id": "meta", "label": "Meta", "type": "AICompany", "description": "Llama open source models. Massive GPU cluster buildout. Diversifying away from pure NVIDIA.", "tier": 4},
    {"id": "amazon", "label": "Amazon / AWS", "type": "AICompany", "description": "Bedrock AI platform. Makes own Trainium/Inferentia chips. Anthropic investor.", "tier": 4},

    # === KEY CONCEPTS ===
    {"id": "export_controls", "label": "US Export Controls", "type": "Concept", "description": "US restrictions on advanced chip/equipment exports to China. ASML banned from shipping EUV to China. NVIDIA has restricted China SKUs (H20).", "tier": 0},
    {"id": "supply_cycle", "label": "Semiconductor Supply Cycle", "type": "Concept", "description": "Demand forecast → fab build (3-5yr) → equipment order (2yr) → 4-5yr supply lag → boom/glut cycle. AI demand has accelerated and concentrated this cycle.", "tier": 0},
    {"id": "cuda_moat", "label": "CUDA Software Moat", "type": "Concept", "description": "NVIDIA's proprietary GPU programming platform. 15+ years of developer adoption. Main reason competitors struggle despite hardware parity.", "tier": 0},
    {"id": "power_constraint", "label": "Power & Cooling Constraint", "type": "Concept", "description": "GB200 NVL72 racks consume 120kW. Data centers limited by power grid capacity. New builds limited by utility approval timelines.", "tier": 0},
]

RELATIONSHIPS = [
    # Equipment → Process
    {"from": "asml", "to": "asml_highna", "type": "MANUFACTURES", "label": "manufactures"},
    {"from": "asml_highna", "to": "tsmc_n2", "type": "ENABLES", "label": "enables sub-2nm lithography"},
    {"from": "asml", "to": "tsmc_n3", "type": "ENABLES", "label": "EUV required for N3"},
    {"from": "kla", "to": "tsmc", "type": "SUPPLIES_TO", "label": "yield inspection tools"},
    {"from": "amat", "to": "tsmc", "type": "SUPPLIES_TO", "label": "deposition/etch tools"},
    {"from": "lam", "to": "tsmc", "type": "SUPPLIES_TO", "label": "etch tools"},

    # Process → Chip
    {"from": "tsmc_n3", "to": "nvidia_blackwell", "type": "PRODUCES", "label": "fabbed on N3"},
    {"from": "tsmc_n2", "to": "nvidia_blackwell", "type": "FUTURE_PRODUCES", "label": "next-gen will use N2"},
    {"from": "tsmc_n3", "to": "amd_mi300x", "type": "PRODUCES", "label": "fabbed on N3/N5"},

    # Memory constraints
    {"from": "sk_hynix", "to": "hbm3e", "type": "SUPPLIES", "label": "primary HBM3e supplier"},
    {"from": "micron", "to": "hbm3e", "type": "SUPPLIES", "label": "ramping HBM3e supply"},
    {"from": "samsung_memory", "to": "hbm3e", "type": "SUPPLIES", "label": "qualifying HBM3e"},
    {"from": "hbm3e", "to": "nvidia_blackwell", "type": "REQUIRED_BY", "label": "requires HBM3e"},
    {"from": "hbm", "to": "tsmc_cowos", "type": "ASSEMBLED_VIA", "label": "bonded via CoWoS"},
    {"from": "tsmc_cowos", "to": "nvidia_blackwell", "type": "PACKAGES", "label": "final packaging step"},
    {"from": "hbm3e", "to": "amd_mi300x", "type": "REQUIRED_BY", "label": "requires HBM3"},

    # Foundry competition
    {"from": "samsung_foundry", "to": "tsmc", "type": "COMPETES_WITH", "label": "foundry competition"},
    {"from": "intel_ifs", "to": "tsmc", "type": "COMPETES_WITH", "label": "foundry competition"},

    # Chip → AI Company
    {"from": "nvidia_blackwell", "to": "openai", "type": "POWERS", "label": "GPT training/inference"},
    {"from": "nvidia_blackwell", "to": "anthropic", "type": "POWERS", "label": "Claude training/inference"},
    {"from": "nvidia_blackwell", "to": "microsoft", "type": "POWERS", "label": "Azure AI infra"},
    {"from": "nvidia_blackwell", "to": "meta", "type": "POWERS", "label": "Llama training"},
    {"from": "nvidia_hopper", "to": "google", "type": "POWERS", "label": "alongside TPUs"},
    {"from": "amd_mi300x", "to": "microsoft", "type": "POWERS", "label": "Azure alternative to NVIDIA"},
    {"from": "amd_mi300x", "to": "meta", "type": "POWERS", "label": "diversification from NVIDIA"},
    {"from": "cerebras", "to": "openai", "type": "INFERENCE_FOR", "label": "fast inference alternative"},

    # Concepts → Nodes
    {"from": "export_controls", "to": "asml", "type": "RESTRICTS", "label": "banned EUV exports to China"},
    {"from": "export_controls", "to": "nvidia", "type": "RESTRICTS", "label": "H100 banned, H20 restricted"},
    {"from": "cuda_moat", "to": "nvidia", "type": "PROTECTS", "label": "software lock-in"},
    {"from": "cuda_moat", "to": "amd", "type": "DISADVANTAGES", "label": "ROCm playing catch-up"},
    {"from": "supply_cycle", "to": "tsmc", "type": "GOVERNS", "label": "3-5yr fab build cycle"},
    {"from": "supply_cycle", "to": "asml", "type": "GOVERNS", "label": "equipment lead times"},
    {"from": "power_constraint", "to": "nvidia_blackwell", "type": "LIMITS", "label": "120kW per rack limits deployment"},
    {"from": "hbm3e", "to": "supply_cycle", "type": "SUBJECT_TO", "label": "HBM capacity ramp is multi-year"},
]
