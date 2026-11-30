// Zhujike主题国际化配置
// 基于SSPanel的.i18n.example.php转换

export interface ZhujikeLocale {
  appName: string
  features: {
    monitoring: {
      title: string
      description: string
    }
    deployment: {
      title: string
      description: string
    }
    billing: {
      title: string
      description: string
    }
    network: {
      title: string
      description: string
    }
    quota: {
      title: string
      description: string
    }
    api: {
      title: string
      description: string
    }
  }
  plans: {
    basic: {
      name: string
      features: {
        traffic: string
        devices: string
        support: string
        standard: string
        relay: string
        iplc: string
      }
    }
    plus: {
      name: string
      features: {
        traffic: string
        devices: string
        support: string
        standard: string
        relay: string
        iplc: string
      }
    }
    pro: {
      name: string
      features: {
        traffic: string
        devices: string
        support: string
        standard: string
        relay: string
        iplc: string
      }
    }
  }
  ui: {
    home: string
    login: string
    register: string
    userCenter: string
    startUsing: string
    purchase: string
    scrollDown: string
    technicalAdvantages: string
    servicePurchase: string
    hardwareProtection: string
    enterUse: string
    footer: {
      slogan: string
    }
  }
  protection: {
    title: string
    description1: string
    description2: string
    maxProtection: string
  }
  dataCenter: {
    coverage: string
  }
}

// 中文配置
export const zhCN: ZhujikeLocale = {
  appName: 'V2Board',
  features: {
    monitoring: {
      title: '秒级状态监控',
      description: '感受云主机心跳，性能瓶颈秒定位'
    },
    deployment: {
      title: '50 秒即开即用',
      description: '分钟建好云主机，想码就码无压力'
    },
    billing: {
      title: '颗粒化小时计费',
      description: '按需计费才是真正的云计算！'
    },
    network: {
      title: '千兆内网互联',
      description: '内部开源镜像站，升级无需再等待'
    },
    quota: {
      title: '动态资源配额',
      description: '大户邻居不可怕，智能配额控制它'
    },
    api: {
      title: '开放接口支持',
      description: '集群维护从此变得So Easy！'
    }
  },
  plans: {
    basic: {
      name: '标准版',
      features: {
        traffic: '500GB 使用流量',
        devices: '3个 在线客户端',
        support: '工单技术支持',
        standard: '国际标准节点',
        relay: '国内中转节点',
        iplc: 'IPLC专线节点'
      }
    },
    plus: {
      name: '高级版',
      features: {
        traffic: '1000GB 使用流量',
        devices: '6个 在线客户端',
        support: '在线客服支持',
        standard: '国际标准节点',
        relay: '国内中转节点',
        iplc: 'IPLC专线节点'
      }
    },
    pro: {
      name: '专业版',
      features: {
        traffic: '2000GB 使用流量',
        devices: '10个 在线客户端',
        support: '在线客服支持',
        standard: '国际标准节点',
        relay: '国内中转节点',
        iplc: 'IPLC专线节点'
      }
    }
  },
  ui: {
    home: '首页',
    login: '登陆',
    register: '注册',
    userCenter: '用户中心',
    startUsing: '开始使用',
    purchase: '购买',
    scrollDown: '向下滚动',
    technicalAdvantages: '技术优势',
    servicePurchase: '服务购买',
    hardwareProtection: '硬件高防',
    enterUse: '进入使用',
    footer: {
      slogan: '一切的开端，梦的延续'
    }
  },
  protection: {
    title: '硬件高防',
    description1: '采用金盾集群进行清洗',
    description2: '一分钟内自动检测 3-7 层攻击包特征启动防御方案',
    maxProtection: '最高可定制升级至 200G 保护'
  },
  dataCenter: {
    coverage: '数据中心覆盖中国(香港)、日本(东京、大阪)、美国(洛杉矶、圣何塞)、新加坡、英国(伦敦)、德国(法兰克福)、荷兰(阿姆斯特丹)'
  }
}

// 英文配置
export const enUS: ZhujikeLocale = {
  appName: 'V2Board',
  features: {
    monitoring: {
      title: 'Second-level Monitoring',
      description: 'Feel the heartbeat of cloud hosts, locate performance bottlenecks in seconds'
    },
    deployment: {
      title: '50 Second Instant Use',
      description: 'Build cloud hosts in minutes, code without pressure'
    },
    billing: {
      title: 'Granular Hourly Billing',
      description: 'Pay-as-you-go is true cloud computing!'
    },
    network: {
      title: 'Gigabit Internal Network',
      description: 'Internal open source mirror site, no more waiting for upgrades'
    },
    quota: {
      title: 'Dynamic Resource Quota',
      description: 'Big neighbors are not scary, smart quota controls them'
    },
    api: {
      title: 'Open API Support',
      description: 'Cluster maintenance becomes So Easy!'
    }
  },
  plans: {
    basic: {
      name: 'Basic',
      features: {
        traffic: '500GB Data',
        devices: '3 Devices',
        support: 'Ticket Support',
        standard: 'Standard Servers',
        relay: 'Relay Servers',
        iplc: 'IPLC Servers'
      }
    },
    plus: {
      name: 'Plus',
      features: {
        traffic: '1000GB Data',
        devices: '6 Devices',
        support: 'LiveChat Support',
        standard: 'Standard Servers',
        relay: 'Relay Servers',
        iplc: 'IPLC Servers'
      }
    },
    pro: {
      name: 'Pro',
      features: {
        traffic: '2000GB Data',
        devices: '10 Devices',
        support: 'LiveChat Support',
        standard: 'Standard Servers',
        relay: 'Relay Servers',
        iplc: 'IPLC Servers'
      }
    }
  },
  ui: {
    home: 'Home',
    login: 'Login',
    register: 'Register',
    userCenter: 'User Center',
    startUsing: 'Get Started',
    purchase: 'Purchase',
    scrollDown: 'Scroll Down',
    technicalAdvantages: 'Technical Advantages',
    servicePurchase: 'Service Purchase',
    hardwareProtection: 'Hardware Protection',
    enterUse: 'Enter Use',
    footer: {
      slogan: 'The beginning of everything, the continuation of dreams'
    }
  },
  protection: {
    title: 'Hardware Protection',
    description1: 'Using Golden Shield cluster for cleaning',
    description2: 'Automatically detect 3-7 layer attack packet features within one minute to start defense plan',
    maxProtection: 'Maximum customizable upgrade to 200G protection'
  },
  dataCenter: {
    coverage: 'Data centers cover China (Hong Kong), Japan (Tokyo, Osaka), United States (Los Angeles, San Jose), Singapore, United Kingdom (London), Germany (Frankfurt), Netherlands (Amsterdam)'
  }
}

// 默认导出中文配置
export default zhCN
