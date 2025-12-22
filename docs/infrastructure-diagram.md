# Global Internet Infrastructure - Dependency Map

```mermaid
flowchart TB
    %% ===== STYLING =====
    classDef tier1 fill:#1a1a2e,stroke:#e94560,color:#fff,stroke-width:2px
    classDef datacenter fill:#16213e,stroke:#0f3460,color:#fff,stroke-width:2px
    classDef cloud fill:#0f3460,stroke:#00d9ff,color:#fff,stroke-width:2px
    classDef cdn fill:#533483,stroke:#e94560,color:#fff,stroke-width:2px
    classDef streaming fill:#ff6b6b,stroke:#fff,color:#fff,stroke-width:2px
    classDef social fill:#4ecdc4,stroke:#fff,color:#1a1a2e,stroke-width:2px
    classDef enterprise fill:#45b7d1,stroke:#fff,color:#1a1a2e,stroke-width:2px
    classDef devtools fill:#96ceb4,stroke:#fff,color:#1a1a2e,stroke-width:2px
    classDef data fill:#dda0dd,stroke:#fff,color:#1a1a2e,stroke-width:2px
    classDef security fill:#ff7f50,stroke:#fff,color:#1a1a2e,stroke-width:2px

    %% ===== LAYER 1: TIER 1 ISPs =====
    subgraph TIER1["🌐 TIER 1 ISPs - Internet Backbone"]
        direction LR
        LUMEN["Lumen/CenturyLink<br/>AS3356"]
        COGENT["Cogent<br/>AS174"]
        NTT["NTT Communications<br/>AS2914"]
        TELIA["Telia Carrier<br/>AS1299"]
        GTT["GTT Communications<br/>AS3257"]
        ZAYO["Zayo Group<br/>AS6461"]
    end

    %% ===== LAYER 2: DATA CENTERS =====
    subgraph DATACENTERS["🏢 Data Centers - Physical Infrastructure"]
        direction LR
        EQUINIX["Equinix<br/>240+ DCs"]
        DIGITAL["Digital Realty<br/>300+ DCs"]
        CORESITE["CoreSite"]
        CYRUSONE["CyrusOne"]
    end

    %% ===== LAYER 3: CLOUD PROVIDERS =====
    subgraph CLOUD["☁️ Cloud Providers - IaaS/PaaS"]
        direction LR
        AWS["Amazon AWS<br/>32% share"]
        AZURE["Microsoft Azure<br/>22% share"]
        GCP["Google Cloud<br/>10% share"]
        ORACLE["Oracle Cloud"]
        IBM["IBM Cloud"]
    end

    %% ===== AWS SERVICES =====
    subgraph AWS_SERVICES["AWS Services"]
        S3["S3 Storage"]
        EC2["EC2 Compute"]
        LAMBDA["Lambda"]
        CLOUDFRONT["CloudFront CDN"]
    end

    %% ===== AZURE SERVICES =====
    subgraph AZURE_SERVICES["Azure Services"]
        BLOB["Blob Storage"]
        AZURECDN["Azure CDN"]
    end

    %% ===== GCP SERVICES =====
    subgraph GCP_SERVICES["GCP Services"]
        GCS["Cloud Storage"]
    end

    %% ===== LAYER 4: CDNs =====
    subgraph CDNS["🚀 CDN / Edge Networks"]
        direction LR
        CLOUDFLARE["Cloudflare<br/>300+ PoPs"]
        AKAMAI["Akamai<br/>365K servers"]
        FASTLY["Fastly"]
    end

    %% ===== LAYER 5: STREAMING =====
    subgraph STREAMING["📺 Streaming Services"]
        direction LR
        NETFLIX["Netflix<br/>230M subs"]
        OPENCONNECT["Netflix Open Connect"]
        YOUTUBE["YouTube<br/>2B users"]
        SPOTIFY["Spotify<br/>500M users"]
        DISNEY["Disney+"]
    end

    %% ===== LAYER 6: SOCIAL =====
    subgraph SOCIAL["👥 Social & Messaging"]
        direction LR
        META["Meta/Facebook<br/>3B users"]
        INSTAGRAM["Instagram"]
        WHATSAPP["WhatsApp"]
    end

    %% ===== LAYER 7: ENTERPRISE SAAS =====
    subgraph ENTERPRISE["💼 Enterprise SaaS"]
        direction LR
        M365["Microsoft 365<br/>400M subs"]
        TEAMS["Microsoft Teams"]
        SALESFORCE["Salesforce"]
        SLACK["Slack"]
        ZOOM["Zoom"]
        WORKDAY["Workday"]
        SERVICENOW["ServiceNow"]
        ATLASSIAN["Atlassian"]
        ADOBE["Adobe CC"]
    end

    %% ===== LAYER 8: E-COMMERCE & PAYMENTS =====
    subgraph ECOMMERCE["🛒 E-commerce & Fintech"]
        direction LR
        SHOPIFY["Shopify<br/>2M merchants"]
        STRIPE["Stripe<br/>$1T+ volume"]
    end

    %% ===== LAYER 9: DEVELOPER TOOLS =====
    subgraph DEVTOOLS["🛠️ Developer Platforms"]
        direction LR
        GITHUB["GitHub<br/>100M devs"]
        DOCKER["Docker Hub"]
        HASHICORP["HashiCorp"]
        VERCEL["Vercel"]
        NETLIFY["Netlify"]
    end

    %% ===== LAYER 10: DATA PLATFORMS =====
    subgraph DATAPLATFORMS["📊 Data & Observability"]
        direction LR
        SNOWFLAKE["Snowflake"]
        MONGODB["MongoDB Atlas"]
        ELASTIC["Elastic"]
        REDIS["Redis Cloud"]
        CONFLUENT["Confluent/Kafka"]
        DATADOG["Datadog"]
        TWILIO["Twilio"]
    end

    %% ===== LAYER 11: IDENTITY & SECURITY =====
    subgraph SECURITY["🔐 Identity & Security"]
        direction LR
        OKTA["Okta"]
        AUTH0["Auth0"]
        CROWDSTRIKE["CrowdStrike"]
        PALOALTO["Palo Alto"]
    end

    %% ===== CONSUMER APPS =====
    subgraph CONSUMER["📱 Consumer Apps"]
        direction LR
        GOOGLE["Google Search"]
        ICLOUD["Apple iCloud"]
    end

    %% ========== RELATIONSHIPS ==========

    %% Data Centers ↔ ISPs
    EQUINIX --> LUMEN
    EQUINIX --> COGENT
    EQUINIX --> NTT
    EQUINIX --> TELIA
    EQUINIX --> GTT
    EQUINIX --> ZAYO
    DIGITAL --> LUMEN
    DIGITAL --> COGENT
    CORESITE --> ZAYO

    %% Cloud Providers → Data Centers & ISPs
    AWS --> EQUINIX
    AWS --> DIGITAL
    AWS --> LUMEN
    AWS --> COGENT
    AZURE --> EQUINIX
    AZURE --> DIGITAL
    AZURE --> LUMEN
    GCP --> EQUINIX
    GCP --> DIGITAL
    ORACLE --> EQUINIX
    IBM --> EQUINIX

    %% Cloud Services → Cloud Providers
    S3 --> AWS
    EC2 --> AWS
    LAMBDA --> AWS
    CLOUDFRONT --> AWS
    BLOB --> AZURE
    AZURECDN --> AZURE
    GCS --> GCP

    %% CDNs → Infrastructure
    CLOUDFLARE --> EQUINIX
    CLOUDFLARE --> LUMEN
    CLOUDFLARE --> COGENT
    CLOUDFLARE --> NTT
    AKAMAI --> EQUINIX
    AKAMAI --> DIGITAL
    AKAMAI --> LUMEN
    FASTLY --> EQUINIX

    %% Streaming → Cloud & CDN
    NETFLIX --> AWS
    NETFLIX --> OPENCONNECT
    NETFLIX --> DATADOG
    OPENCONNECT --> EQUINIX
    YOUTUBE --> GCP
    YOUTUBE -.-> CLOUDFLARE
    SPOTIFY --> GCP
    SPOTIFY --> FASTLY
    DISNEY --> AWS
    DISNEY --> AKAMAI

    %% Social → Infrastructure
    META --> EQUINIX
    META --> LUMEN
    INSTAGRAM --> META
    WHATSAPP --> META

    %% Enterprise → Cloud & CDN
    M365 --> AZURE
    M365 --> AKAMAI
    TEAMS --> AZURE
    TEAMS --> AZURECDN
    SALESFORCE --> AWS
    SALESFORCE --> GCP
    SALESFORCE --> CLOUDFLARE
    SLACK --> AWS
    SLACK --> CLOUDFLARE
    SLACK --> DATADOG
    ZOOM --> AWS
    ZOOM --> ORACLE
    ZOOM --> CLOUDFLARE
    WORKDAY --> AWS
    WORKDAY --> EQUINIX
    SERVICENOW --> AZURE
    SERVICENOW --> EQUINIX
    ATLASSIAN --> AWS
    ATLASSIAN --> CLOUDFLARE
    ADOBE --> AZURE
    ADOBE --> AWS
    ADOBE --> AKAMAI

    %% E-commerce → Cloud & Services
    SHOPIFY --> GCP
    SHOPIFY --> CLOUDFLARE
    SHOPIFY --> STRIPE
    SHOPIFY --> DATADOG
    STRIPE --> AWS

    %% Developer Tools → Cloud & CDN
    GITHUB --> AZURE
    GITHUB --> CLOUDFLARE
    GITHUB --> DATADOG
    DOCKER --> AWS
    HASHICORP --> AWS
    HASHICORP --> AZURE
    HASHICORP --> GCP
    VERCEL --> AWS
    VERCEL -.-> CLOUDFLARE
    NETLIFY --> AWS
    NETLIFY --> CLOUDFLARE

    %% Data Platforms → Cloud (Multi-cloud)
    SNOWFLAKE --> AWS
    SNOWFLAKE --> AZURE
    SNOWFLAKE --> GCP
    MONGODB --> AWS
    MONGODB --> AZURE
    MONGODB --> GCP
    ELASTIC --> AWS
    ELASTIC --> AZURE
    ELASTIC --> GCP
    REDIS --> AWS
    REDIS --> AZURE
    REDIS --> GCP
    CONFLUENT --> AWS
    CONFLUENT --> AZURE
    CONFLUENT --> GCP
    DATADOG --> AWS
    DATADOG --> GCP
    DATADOG --> AZURE
    DATADOG --> TWILIO
    TWILIO --> AWS

    %% Security/Identity → Cloud
    OKTA --> AWS
    OKTA --> CLOUDFLARE
    AUTH0 --> AWS
    AUTH0 --> OKTA
    CROWDSTRIKE --> AWS
    PALOALTO --> AWS
    PALOALTO --> GCP

    %% Consumer → Cloud & CDN
    GOOGLE --> GCP
    ICLOUD --> GCP
    ICLOUD --> AWS
    ICLOUD --> CLOUDFLARE

    %% Authentication relationships (dashed)
    STRIPE -.->|SSO| OKTA
    SHOPIFY -.->|SSO| OKTA
    SALESFORCE -.->|SSO| OKTA
    SLACK -.->|SSO| OKTA
    ZOOM -.->|SSO| OKTA

    %% Apply styles
    class LUMEN,COGENT,NTT,TELIA,GTT,ZAYO tier1
    class EQUINIX,DIGITAL,CORESITE,CYRUSONE datacenter
    class AWS,AZURE,GCP,ORACLE,IBM cloud
    class CLOUDFLARE,AKAMAI,FASTLY,CLOUDFRONT,AZURECDN cdn
    class NETFLIX,OPENCONNECT,YOUTUBE,SPOTIFY,DISNEY streaming
    class META,INSTAGRAM,WHATSAPP social
    class M365,TEAMS,SALESFORCE,SLACK,ZOOM,WORKDAY,SERVICENOW,ATLASSIAN,ADOBE enterprise
    class GITHUB,DOCKER,HASHICORP,VERCEL,NETLIFY devtools
    class SNOWFLAKE,MONGODB,ELASTIC,REDIS,CONFLUENT,DATADOG,TWILIO data
    class OKTA,AUTH0,CROWDSTRIKE,PALOALTO security
```

## Legend

| Layer | Color | Description |
|-------|-------|-------------|
| 🔴 Tier 1 ISPs | Dark red border | Internet backbone carriers (settlement-free peering) |
| 🔵 Data Centers | Dark blue | Physical colocation and interconnection |
| 🔷 Cloud Providers | Cyan border | IaaS/PaaS hyperscalers |
| 🟣 CDNs | Purple | Content delivery and edge networks |
| 🔴 Streaming | Red | Video/audio streaming services |
| 🟢 Social | Teal | Social media and messaging |
| 🔵 Enterprise | Light blue | B2B SaaS applications |
| 🟢 DevTools | Green | Developer platforms and tools |
| 🟣 Data | Pink | Data platforms and observability |
| 🟠 Security | Orange | Identity and security services |

## Key Insights

### Single Points of Failure
- **Equinix** is the most critical interconnection point (all clouds, all CDNs, major SaaS)
- **AWS** hosts the majority of SaaS applications
- **Cloudflare** provides edge security for most modern applications
- **Lumen/CenturyLink** is the largest Tier 1 backbone

### Multi-Cloud Deployments
- Snowflake, MongoDB, Elastic, Redis, Confluent, HashiCorp, Datadog all run on AWS + Azure + GCP

### Interesting Dependencies
- **Apple iCloud** uses both AWS and GCP for storage, plus Cloudflare for Private Relay
- **Netflix** runs control plane on AWS but content delivery via their own Open Connect CDN
- **Zoom** uses both AWS and Oracle Cloud (emergency capacity deal during pandemic)
- **Shopify** payments powered by Stripe

### CDN Choices
- Enterprise/media companies → **Akamai** (Disney, Adobe, Microsoft)
- Modern SaaS/startups → **Cloudflare** (Slack, Shopify, GitHub, Atlassian)
- Developer-focused → **Fastly** (Spotify)
