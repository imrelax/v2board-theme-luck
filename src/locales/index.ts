// 多语言支持系统
import { ref, computed } from 'vue'

// 支持的语言类型
export type SupportedLocale = 'zh-CN' | 'zh-TW' | 'en-US' | 'ja-JP' | 'ko-KR'

// 语言配置接口
export interface LanguageConfig {
  code: SupportedLocale
  name: string
  nativeName: string
  flag: string
  rtl?: boolean
}

// 支持的语言列表
export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    code: 'zh-CN',
    name: 'Chinese (Simplified)',
    nativeName: '简体中文',
    flag: 'CN'
  },
  {
    code: 'zh-TW',
    name: 'Chinese (Traditional)',
    nativeName: '繁體中文',
    flag: 'TW'
  },
  {
    code: 'en-US',
    name: 'English',
    nativeName: 'English',
    flag: 'US'
  },
  {
    code: 'ja-JP',
    name: 'Japanese',
    nativeName: '日本語',
    flag: 'JP'
  },
  {
    code: 'ko-KR',
    name: 'Korean',
    nativeName: '한국어',
    flag: 'KR'
  }
]

// 翻译文本接口
export interface TranslationMessages {
  common: {
    confirm: string
    cancel: string
    save: string
    delete: string
    edit: string
    loading: string
    error: string
    success: string
    warning: string
    info: string
    close: string
    back: string
    next: string
    previous: string
    search: string
    clear: string
    refresh: string
    submit: string
    reset: string
    copy: string
    download: string
    upload: string
    select: string
    selectAll: string
    none: string
    all: string
    yes: string
    no: string
    globalLoading: string
    // 页面加载消息
    loadingMessages: {
      dashboard: string
      orders: string
      tickets: string
      invite: string
      traffic: string
      refreshTickets: string
      config: string
      theme: string
    }
    // Toast消息
    toastMessages: {
      importingToClient: string
      importFailedToClient: string
    }
    // 错误消息
    errorMessages: {
      configLoadFailed: string
      configLoadFailedDesc: string
      themeLoadFailed: string
      themeLoadFailedDesc: string
      componentLoadFailed: string
    }
  }
  theme: {
    light: string
    dark: string
    auto: string
    toggle: string
    current: string
  }
  language: {
    switch: string
    current: string
    select: string
  }

  // {{ AURA-X: Add - 未授权页面翻译接口. Confirmed via zhi___(). }}
  unauthorized: {
    title: string
    description: string
    contact_title: string
    email: string
    support: string
    retry: string
    retrying: string
    tech_info: string
    backend_url: string
    timestamp: string
    user_agent: string
  }
  navigation: {
    home: string
    dashboard: string
    profile: string
    settings: string
    logout: string
    login: string
    register: string
  }
  // {{ AURA-X: Expand - 登录页面完整多语言支持. Confirmed via zhi___(ID:1737032900). }}
  auth: {
    // 基础认证
    login: string
    register: string
    logout: string
    email: string
    password: string
    confirmPassword: string
    forgotPassword: string
    rememberMe: string
    loginSuccess: string
    loginFailed: string
    registerSuccess: string
    registerFailed: string

    // 登录表单
    loginForm: {
      title: string
      subtitle: string
      emailLabel: string
      emailPlaceholder: string
      passwordLabel: string
      passwordPlaceholder: string
      forgotPasswordLink: string
      rememberMeLabel: string
      loginButton: string
      loggingIn: string
      switchToRegister: string
    }

    // 注册表单
    registerForm: {
      title: string
      subtitle: string
      emailLabel: string
      emailPlaceholder: string
      emailPrefixPlaceholder: string
      selectDomain: string
      passwordLabel: string
      passwordPlaceholder: string
      confirmPasswordLabel: string
      confirmPasswordPlaceholder: string
      emailCodeLabel: string
      emailCodePlaceholder: string
      getCodeButton: string
      gettingCode: string
      inviteCodeLabel: string
      inviteCodePlaceholder: string
      agreeTermsText: string
      termsOfServiceLink: string
      registerButton: string
      registering: string
      switchToLogin: string
    }

    // 忘记密码
    forgotPasswordForm: {
      title: string
      emailLabel: string
      emailPlaceholder: string
      newPasswordLabel: string
      newPasswordPlaceholder: string
      confirmPasswordLabel: string
      confirmPasswordPlaceholder: string
      emailCodeLabel: string
      emailCodePlaceholder: string
      getCodeButton: string
      gettingCode: string
      resetButton: string
      resetting: string
      cancelButton: string
    }

    // 验证和错误消息
    validation: {
      emailRequired: string
      emailInvalid: string
      passwordRequired: string
      passwordMinLength: string
      confirmPasswordRequired: string
      passwordMismatch: string
      emailCodeRequired: string
      agreeTermsRequired: string
      captchaRequired: string
      emailPrefixRequired: string
      emailSuffixRequired: string
    }

    // 成功和错误消息
    messages: {
      loginSuccess: string
      registerSuccess: string
      registerSuccessRedirect: string
      registerSuccessLogin: string
      resetPasswordSuccess: string
      emailCodeSent: string
      emailCodeSending: string
      emailCodeWait: string
      emailNotRegistered: string
      emailCodeIncorrect: string
      emailSuffixNotAllowed: string
      resetPasswordFailed: string
      loginFailed: string
      emailOrPasswordError: string
      passwordAttemptsExceeded: string
      registerFailed: string
      networkError: string
      fillCompleteInfo: string
      completeCaptcha: string
      // 新增的后端错误消息
      sendingFrequently: string
      invalidCodeIncorrect: string
      emailCodeCannotBeEmpty: string
      gmailAliasNotSupported: string
      registrationClosed: string
      invitationCodeRequired: string
      invalidInvitationCode: string
      emailAlreadyExists: string
      accountSuspended: string
      tokenError: string
      emailNotRegisteredInSystem: string
      resetFailed: string
      resetFailedTryLater: string
    }

    // 弹窗和对话框
    popup: {
      title: string
      content: string
      buttonText: string
      knowButton: string
    }

    // 服务条款
    terms: {
      title: string
      agreeButton: string
      content: string
    }
  }

  // Global Proxy 主题
  globalProxy: {
    navigation: {
      features: string
      networkFeatures: string
      dataStats: string
      pricing: string
      support: string
      getStarted: string
      userCenter: string
      login: string
    }

    stats: {
      title: string
      subtitle: string
      users: string
      nodes: string
      countries: string
      uptime: string
      globalCoverage: string
      serverCoverage: string
      nodeUnit: string
    }

    progress: {
      loading: string
      loadingProgress: string
    }

    pricing: {
      title: string
      subtitle: string
      popular: string
      selectPlan: string
      noPlansAvailable: string
      switchPlanType: string
      planTypes: {
        regular: string
        onetime: string
      }
      defaultPlans: {
        basic: string
        professional: string
        enterprise: string
      }
      contactService: string
      periods: {
        monthly: string
        quarterly: string
        halfYearly: string
        yearly: string
        onetime: string
        price: string
      }

      description: {
        traffic: string
        devices: string
        unlimited: string
        unlimitedSpeed: string
      }
    }

    support: {
      title: string
      subtitle: string
      onlineChat: {
        title: string
        description: string
        button: string
      }
      ticketSystem: {
        title: string
        description: string
        button: string
      }
      knowledgeBase: {
        title: string
        description: string
        button: string
      }
      contact: {
        needMoreHelp: string
        teamSupport: string
        onlineTime: string
      }
    }

    loading: {
      steps: {
        initNetwork: string
        connectNodes: string
        optimizePath: string
        loadResources: string
        ready: string
      }
      fallback: string
    }

    features: {
      title: string
      subtitle: string
      streaming: {
        title: string
        description: string
      }
      superServer: {
        title: string
        description: string
      }
      tunnelRelay: {
        title: string
        description: string
      }
      ipv6Support: {
        title: string
        description: string
      }
      smartRouting: {
        title: string
        description: string
      }
      stableGaming: {
        title: string
        description: string
      }
      multiDevice: {
        title: string
        description: string
      }
      highSpeedDownload: {
        title: string
        description: string
      }
      tryNow: string
    }

    hero: {
      title1: string
      title2: string
      subtitle1: string
      subtitle2: string
      getStarted: string
      viewPlans: string
      scrollHint: string
      features: {
        highSpeed: string
        globalNodes: string
        militaryEncryption: string
        streamingUnlock: string
      }
    }

    networkFlow: {
      title: string
      subtitle: string
      encryptionInfo: string
      userDevice: string
      transitServer: string
      tunnelServer: string
      servers: {
        us: string
        eu: string
        asia: string
        oceania: string
      }
      encryption: string
    }
  }
  dashboard: {
    overview: string
    statistics: string
    recent: string
    quickActions: string
    trafficAlert: {
      usageMessage: string
      buyResetPackage: string
      renewExpiryMessage: string
      renewNow: string
    }
  }
  plans: {
    // 页面标题和描述
    title: string
    subtitle: string
    selectPlan: string
    // 套餐类型
    planTypes: {
      regular: string
      onetime: string
      regularShort: string
      onetimeShort: string
    }
    // 套餐信息
    planInfo: {
      devices: string
      speed: string
      unlimited: string
      unlimitedSpeed: string
      traffic: string
      features: string
    }
    // 购买相关
    purchase: {
      buyNow: string
      selectPeriod: string
      originalPrice: string
      finalPrice: string
      discount: string
      couponCode: string
      applyCoupon: string
      removeCoupon: string
      confirmPurchase: string
      processing: string
      ownedPlan: string
      renewPlan: string
      repurchase: string
    }
    // 模态框
    modals: {
      purchaseTitle: string
      purchaseDescription: string
      warningTitle: string
      warningDescription: string
      importantNotice: string
      planComparison: string
      currentPlan: string
      newPlan: string
      inUse: string
      switchTo: string
      aboutToPurchase: string
      traffic: string
      devices: string
      price: string
      unlimited: string
      cancelPurchase: string
      planName: string
      purchasePeriod: string
      planPrice: string
      coupon: string
      finalAmount: string
      couponPlaceholder: string
      apply: string
      applied: string
      couponAmount: string
      originalPrice: string
      discount: string
      finalAmountLabel: string
      orderConfirmationTitle: string
      orderConfirmationDescription: string
      orderConfirmationCancel: string
      orderConfirmationConfirm: string
      subscriptionDeduction: string
      balanceRefund: string
      cancel: string
      creatingOrder: string
      freeGet: string
      confirmPurchase: string
    }
    // 状态和提示
    status: {
      noPlansAvailable: string
      soldOut: string
      currentPlan: string
      cannotPurchase: string
      purchaseRestriction: string
      popular: string
    }
    // 警告信息
    warnings: {
      trafficReset: string
      trafficResetDetails: string
      unusedTrafficCleared: string
      newPlanEffective: string
      deviceSpeedLimits: string
      downgradeCaution: string
      purchaseAdvice: string
      mobileWarningText: string
      immediateReplace: string
      clearRemaining: string
      newPlanTakeEffect: string
      purchaseInfo: string
    }
    // 加载状态
    loading: {
      loadingPlans: string
    }
    // 订阅周期
    periods: {
      monthly: string
      quarterly: string
      halfYearly: string
      yearly: string
      twoYearly: string
      threeYearly: string
      onetime: string
      month: string
      quarter: string
      halfYear: string
      year: string
      twoYear: string
      threeYear: string
      onetimePay: string
      reset: string
    }

    // 主题相关
    themes: {
      basicService: string
      planNames: {
        standard: string
        premium: string
        enhanced: string
      }
      features: {
        traffic: string
        clients: string
        support: string
        workOrderSupport: string
        onlineSupport: string
        internationalNodes: string
        domesticNodes: string
        iplcNodes: string
      }
      billing: {
        monthly: string
      }
    }
  }
  // 支付相关
  payment: {
    // 基础词汇
    method: string
    amount: string
    status: string
    pending: string
    completed: string
    failed: string
    refunded: string
    history: string
    // PaymentSelector组件
    selector: {
      title: string
      selectMethod: string
      loading: string
      noMethods: string
      contactAdmin: string
      // 订单信息
      order: string
      period: string
      originalPrice: string
      couponDiscount: string
      usedBalance: string
      actualPayment: string
      // 按钮和状态
      cancel: string
      confirmPayment: string
      processing: string
      // 描述文本
      planPurchaseDesc: string
      orderPaymentDesc: string
      defaultDesc: string
    }
    // 消息提示
    messages: {
      paymentSuccess: string
      redirectingToApp: string
      paymentFailed: string
      loadMethodsFailed: string
    }
    // {{ AURA-X: Add - 支付成功模态框类型定义. Approval: zhi___(ID:1737000200). }}
    // 支付成功模态框
    successModal: {
      title: string
      description: string
      orderInfo: string
      planName: string
      orderNumber: string
      paymentAmount: string
      viewOrders: string
      continueShopping: string
      close: string
    }
    // 支付方式名称
    methods: {
      alipay: string
      wechat: string
      balance: string
      bank: string
      paypal: string
      stripe: string
      crypto: string
    }
  }

  // 订单相关
  orders: {
    // 页面标题
    title: string
    description: string
    // 面包屑
    breadcrumb: {
      dashboard: string
      orders: string
      orderList: string
    }
    // 状态
    status: {
      pending: string
      processing: string
      cancelled: string
      completed: string
      discounted: string
      unknown: string
    }
    // 类型
    type: {
      new: string
      renew: string
      upgrade: string
      reset: string
      recharge: string
      unknown: string
    }
    // 操作
    actions: {
      view: string
      pay: string
      cancel: string
      detail: string
      refresh: string
    }
    // 表格
    table: {
      type: string
      orderNumber: string
      planInfo: string
      amount: string
      status: string
      createTime: string
      actions: string
    }
    // 消息
    messages: {
      noOrders: string
      noOrdersDesc: string
      loading: string
      loadFailed: string
      paymentPrepFailed: string
      cancelSuccess: string
      cancelFailed: string
      paymentSuccess: string
      paymentWaiting: string
      paymentTimeout: string
      paymentCheckFailed: string
      orderCancelled: string
      orderStatusUnknown: string
      totalOrders: string
    }
    // 筛选
    filters: {
      all: string
      pending: string
      processing: string
      cancelled: string
      completed: string
      discounted: string
    }
    // 金额相关
    amount: {
      discount: string
      balance: string
      recharge: string
      accountRecharge: string
      unknownPlan: string
    }
    // 订单详情
    detail: {
      basicInfo: string
      rechargeInfo: string
      planInfo: string
      rechargeType: string
      period: string
      rechargeAmount: string
      rechargeDesc: string
      rechargeDescText: string
      trafficQuota: string
      deviceLimit: string
      unlimited: string
      devices: string
      costBreakdown: string
      planCost: string
      discountAmount: string
      balancePayment: string
      handlingFee: string
      surplusValue: string
      refundAmount: string
      finalAmount: string
      payNow: string
    }
  }

  // 服务器节点相关
  servers: {
    // 页面标题
    title: string
    description: string
    // 面包屑
    breadcrumb: {
      management: string
      list: string
    }
    // 列表相关
    list: {
      title: string
      count: string
      search: {
        placeholder: string
        button: string
      }
      filter: {
        allStatus: string
        online: string
        offline: string
      }
      loading: string
      empty: {
        title: string
        noMatch: string
        noServers: string
      }
    }
    // 表格标题
    table: {
      status: string
      name: string
      type: string
      rate: string
      streaming: string
      actions: string
    }
    // 状态
    status: {
      online: string
      offline: string
      unavailable: string
    }
    // 操作
    actions: {
      viewQRCode: string
      viewDetails: string
      copy: string
      close: string
    }
    // 二维码对话框
    qrcode: {
      title: string
      description: string
      scanTitle: string
      copyLink: string
      close: string
    }
    // 消息提示
    messages: {
      loadFailed: string
      loadingPage: string
      generateQRFailed: string
      copySuccess: string
      copyFailed: string
    }
    // 世界地图
    worldMap: {
      title: string
      loading: string
      nodeCount: string
      onlineStatus: string
      zoomIn: string
      zoomOut: string
      reset: string
    }
    // {{ AURA-X: Modify - 添加移动端文本类型. Confirmed via zhi___(). }}
    // 客服联系
    contactSupport: {
      title: string
      description: string
      descriptionMobile: string
      button: string
      ticketCreated: string
    }
  }
  // 流量统计相关
  traffic: {
    // 页面标题
    title: string
    description: string
    // 面包屑
    breadcrumb: {
      dashboard: string
      traffic: string
      records: string
    }
    // 功能禁用
    disabled: {
      title: string
      message: string
      backToDashboard: string
    }
    // 统计卡片
    stats: {
      todayTraffic: string
      monthTraffic: string
      remainingTraffic: string
      totalTraffic: string
    }
    // 图表
    chart: {
      title: string
      description: string
      totalData: string
      upload: string
      download: string
      yAxisUnit: string
    }
    // 表格
    table: {
      title: string
      headers: {
        recordTime: string
        actualUpload: string
        actualDownload: string
        billedTraffic: string
        trafficRate: string
      }
      loading: string
      noData: string
      showingRecords: string
      previousPage: string
      nextPage: string
    }
    // 消息
    messages: {
      loadStatsFailed: string
      loadDataFailed: string
      refreshSuccess: string
      refreshFailed: string
    }
    // 工具提示
    tooltip: {
      total: string
      trafficDetails: string
      dataDetails: string
      dateFormat: string
    }
    // 操作按钮
    actions: {
      refreshData: string
    }
  }

  // 邀请相关
  invite: {
    // 页面标题
    title: string
    description: string
    // 面包屑
    breadcrumb: {
      dashboard: string
      invite: string
      management: string
    }
    // 功能禁用
    disabled: {
      title: string
      description: string
      backToDashboard: string
    }
    // 统计卡片
    stats: {
      inviteUsers: string
      validUsers: string
      commissionBalance: string
      availableForTransfer: string
      totalCommission: string
      totalEarnings: string
      commissionRate: string
      orderCommissionRate: string
    }
    // 邀请码管理
    codeManagement: {
      title: string
      description: string
      generate: string
      generating: string
      noCodesYet: string
      noCodesDesc: string
      status: {
        normal: string
        disabled: string
      }
      actions: {
        copyLink: string
        copy: string
        qrCode: string
        code: string
        clickToCopy: string
      }
      info: {
        visits: string
        createTime: string
        status: string
      }
    }
    // 佣金操作
    commission: {
      transfer: {
        title: string
        description: string
        availableAmount: string
        transferToBalance: string
      }
      withdraw: {
        title: string
        description: string
        availableAmount: string
        applyWithdraw: string
      }
    }
    // 佣金记录
    records: {
      title: string
      description: string
      commissionType: string
      noRecords: string
      noRecordsDesc: string
    }
    // 确认对话框
    transferConfirm: {
      title: string
      description: string
      transferAmount: string
      direction: string
      directionText: string
      arrivalTime: string
      immediate: string
      importantNotice: string
      notices: {
        irreversible: string
        immediateTransfer: string
        recordGenerated: string
      }
      cancel: string
      confirm: string
    }
    // 划转模态框
    transferModal: {
      title: string
      description: string
      commissionBalance: string
      accountBalance: string
      transferAmount: string
      transferAmountPlaceholder: string
      minAmount: string
      maxAmount: string
      quickSelect: string
      all: string
      tips: {
        title: string
        description: string
      }
      insufficientBalance: {
        title: string
        description: string
      }
      cancel: string
      transferring: string
      confirmTransfer: string
      errors: {
        invalidAmount: string
        exceedsBalance: string
      }
    }
    // 提现模态框
    withdrawModal: {
      title: string
      description: string
      unavailable: {
        title: string
        description: string
      }
      withdrawMethod: string
      withdrawMethodPlaceholder: string
      withdrawAccount: string
      withdrawAccountPlaceholder: string
      accountTip: string
      cancel: string
      submitting: string
      submitApplication: string
    }
    // 二维码模态框
    qrCodeModal: {
      title: string
      description: string
      inviteCode: string
      generating: string
      generateFailed: string
      regenerate: string
      qrCodeAlt: string
      copyInviteLink: string
      instructions: {
        title: string
        point1: string
        point2: string
        point3: string
      }
      close: string
      copySuccess: string
      copyFailed: string
    }
    // 操作消息
    messages: {
      transferSuccess: string
      transferFailed: string
      withdrawSuccess: string
      withdrawFailed: string
      // Composable中的消息
      loadDataFailed: string
      loadRecordsFailed: string
      generateCodeSuccess: string
      generateCodeFailed: string
      generateCodeNetworkFailed: string
      copySuccess: string
      copyFailed: string
      shareToWeChatInfo: string
      noInviteCode: string
      transferSuccessAmount: string
      commissionInsufficient: string
      transferRetry: string
      userNotExist: string
      transferNetworkFailed: string
      withdrawTicketSuccess: string
      withdrawNotSupported: string
      withdrawMethodUnsupported: string
      withdrawMinimumNotMet: string
      withdrawNetworkFailed: string
    }
    // 基础字段
    code: string
    link: string
    share: string
    referrals: string
    earnings: string
  }
  // {{ AURA-X: Add - 工单系统多语言支持. Confirmed via zhi___(ID:1737032800). }}
  tickets: {
    // 页面标题和描述
    title: string
    description: string
    breadcrumb: {
      tickets: string
      myTickets: string
    }
    // 按钮和操作
    actions: {
      refresh: string
      create: string
      createFirst: string
      view: string
      close: string
      reply: string
      submit: string
      submitting: string
      cancel: string
    }
    // 卡片和列表
    list: {
      title: string
      description: string
      noTickets: string
      noTicketsDesc: string
      loading: string
    }
    // 工单状态
    status: {
      open: string
      closed: string
      pending: string
      replied: string
      waitingReply: string
    }
    // 优先级
    priority: {
      low: string
      medium: string
      high: string
      lowDesc: string
      mediumDesc: string
      highDesc: string
    }
    // 创建工单模态框
    createModal: {
      title: string
      description: string
      subject: string
      subjectPlaceholder: string
      priority: string
      priorityPlaceholder: string
      message: string
      messagePlaceholder: string
      alertTitle: string
      alertDescription: string
      creating: string
    }
    // 工单详情模态框
    detailModal: {
      title: string
      loading: string
      loadingContent: string
      noMessages: string
      addReply: string
      replyPlaceholder: string
      replying: string
      sendReply: string
      closedNotice: string
      closeButton: string
    }
    // Toast消息
    messages: {
      createSuccess: string
      createFailed: string
      closeSuccess: string
      closeFailed: string
      replySuccess: string
      replyFailed: string
      loadFailed: string
      networkError: string
    }
  }

  // {{ AURA-X: Add - Documents页面多语言支持. Confirmed via zhi___(ID:1737032800). }}
  // 文档页面
  documents: {
    // 页面标题和描述
    title: string
    description: string

    // 面包屑导航
    breadcrumb: {
      dashboard: string
      documents: string
      documentList: string
    }

    // 操作按钮
    actions: {
      refresh: string
      reload: string
      viewDocument: string
    }

    // 分类筛选
    categories: {
      all: string
    }

    // 文档列表
    list: {
      noDocuments: string
      noDocumentsDesc: string
      updatedAt: string
      loadingContent: string
      noContent: string
      clickToView: string
    }

    // 错误状态
    error: {
      loadFailed: string
      loadDocumentsFailed: string
      getDocumentDetailFailed: string
    }

    // 加载状态
    loading: {
      loadingDocuments: string
    }
  }

  // {{ AURA-X: Add - Profile页面多语言支持. Confirmed via zhi___(ID:1737032800). }}
  // 个人资料页面
  profile: {
    // 页面标题和描述
    title: string
    description: string

    // 面包屑导航
    breadcrumb: {
      dashboard: string
      profile: string
      accountSettings: string
    }

    // 安全设置
    security: {
      title: string
      description: string
      currentPassword: string
      newPassword: string
      confirmPassword: string
      currentPasswordPlaceholder: string
      newPasswordPlaceholder: string
      confirmPasswordPlaceholder: string
      updatePassword: string
      updating: string
    }

    // 通知设置
    notifications: {
      title: string
      description: string
      expireReminder: string
      expireReminderDesc: string
      trafficReminder: string
      trafficReminderDesc: string
    }

    // 订阅管理
    subscription: {
      title: string
      description: string
      resetTitle: string
      resetDescription: string
      resetButton: string
      resetting: string
    }

    // 消息提示
    messages: {
      passwordUpdated: string
      passwordUpdateFailed: string
      expireReminderEnabled: string
      expireReminderDisabled: string
      trafficReminderEnabled: string
      trafficReminderDisabled: string
      notificationUpdateFailed: string
      subscriptionReset: string
      subscriptionResetFailed: string
    }

    // 表单验证
    validation: {
      currentPasswordRequired: string
      newPasswordRequired: string
      passwordMinLength: string
      confirmPasswordRequired: string
      passwordMismatch: string
    }

    // 加载状态
    loading: {
      loadingProfile: string
    }
  }

  // Cool 主题
  cool: {
    navigation: {
      features: string
      pricing: string
      support: string
      register: string
      login: string
      userCenter: string
    }

    hero: {
      subtitle: string
      getStarted: string
    }

    features: {
      service: {
        title: string
        description: string
      }
      portable: {
        title: string
        description: string
      }
      tutorial: {
        title: string
        description: string
      }
      stable: {
        title: string
        description: string
      }
    }

    services: {
      title: string
      subtitle: string
      highSpeed: string
      portableSetup: string
      costSaving: string
      globalConnect: string
      carrierFriendly: string
      multiAppCompatible: string
    }

    pricing: {
      title: string
      subtitle: string
      recommended: string
      prepaidNotice: string
      enterpriseNotice: string
      planTypes: {
        regular: string
        onetime: string
      }
      periods: {
        monthly: string
        quarterly: string
        halfYearly: string
        yearly: string
        onetime: string
        price: string
      }
      description: {
        traffic: string
        devices: string
        unlimited: string
        unlimitedSpeed: string
      }
      units: {
        gb: string
        tb: string
        mbps: string
        device: string
        devices: string
      }
      selectPlan: string
    }

    footer: {
      description: string
      commitment: string
      services: {
        title: string
        networkAcceleration: string
        privacyProtection: string
        enterpriseSolution: string
        technicalSupport: string
      }
      support: {
        title: string
        helpCenter: string
        tutorials: string
        faq: string
      }
      legal: {
        title: string
        userAgreement: string
        privacyPolicy: string
        refundPolicy: string
        disclaimer: string
      }
    }
  }

  // Jobfolio 主题
  jobfolio: {
    navigation: {
      features: string
      pricing: string
      about: string
      contact: string
      login: string
      getStarted: string
    }

    hero: {
      badge: string
      title: {
        speed: string
        enjoy: string
        freedom: string
      }
      subtitle: string
      getStarted: string
    }

    features: {
      title: string
      subtitle: string
      items: {
        speed: {
          title: string
          description: string
        }
        security: {
          title: string
          description: string
        }
        global: {
          title: string
          description: string
        }
        multiDevice: {
          title: string
          description: string
        }
        smartOptimization: {
          title: string
          description: string
        }
        support247: {
          title: string
          description: string
        }
      }
    }

    pricing: {
      title: string
      subtitle: string
      loading: string
      error: string
      mostPopular: string
      selectPlan: string
      free: string
      monthly: string
      quarterly: string
      halfYearly: string
      yearly: string
      onetime: string
      contactService: string
    }

    about: {
      title: string
      subtitle: string
      items: {
        professionalTeam: {
          title: string
          description: string
        }
        globalService: {
          title: string
          description: string
        }
        userFirst: {
          title: string
          description: string
        }
      }
      stats: {
        globalNodes: string
        serviceCountries: string
        activeUsers: string
        technicalSupport: string
      }
    }

    contact: {
      title: string
      subtitle: string
      methods: {
        ticket: {
          title: string
          description: string
        }
        onlineService: {
          title: string
          description: string
        }
        telegram: {
          title: string
          description: string
        }
      }
      cta: {
        title: string
        subtitle: string
        button: string
      }
    }

    footer: {
      description: string
      copyright: string
      sections: {
        products: {
          title: string
          features: string
          pricing: string
          clientDownload: string
          tutorials: string
        }
        support: {
          title: string
          contact: string
          helpCenter: string
          terms: string
          privacy: string
        }
      }
    }
  }

  // Zujike主题翻译
  zujike: {
    common: {
      scrollTip: string
    }
    navigation: {
      home: string
      userCenter: string
      login: string
    }
    hero: {
      title: {
        line1: {
          prefix: string
          highlight: string
          suffix: string
        }
        line2: string
      }
      startButton: string
    }
    techFeatures: {
      title: string
      items: {
        monitoring: {
          title: string
          description: string
        }
        quickStart: {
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
    }
    pricing: {
      title: string
      loading: string
      error: string
      fallback: string
      buy: string
      note: string
      monthly: string
      quarterly: string
      halfYearly: string
      yearly: string
      onetime: string
      contactService: string
      planTypes: {
        regular: string
        onetime: string
      }
    }
    defense: {
      title: string
      description: {
        line1: string
        line2: string
      }
      button: string
      note: string
    }
    footer: {
      slogan: string
      copyright: string
      dashboard: string
    }
  }

  // Malio主题翻译
  malio: {
    navigation: {
      home: string
      features: string
      pricing: string
      support: string
      userCenter: string
      login: string
    }
    hero: {
      newBadge: string
      newText: string
      title: string
      description: string
      startButton: string
      userCenterLink: string
      loginLink: string
    }
    features: {
      title: string
      subtitle: string
      items: {
        globalNodes: {
          title: string
          description: string
        }
        highSpeed: {
          title: string
          description: string
        }
        security: {
          title: string
          description: string
        }
        multiDevice: {
          title: string
          description: string
        }
        smartRouting: {
          title: string
          description: string
        }
        support247: {
          title: string
          description: string
        }
      }
    }
    pricing: {
      title: string
      subtitle: string
      loading: string
      error: string
      retry: string
      recommended: string
      selectButton: string
      monthly: string
      quarterly: string
      halfYearly: string
      yearly: string
      onetime: string
      contactService: string
      planTypes: {
        regular: string
        onetime: string
      }
      popularBadge: string
      description: {
        traffic: string
        devices: string
        unlimited: string
        unlimitedSpeed: string
      }
    }
    callout: {
      subtitle: string
      title: string
      servers: string
      regions: string
      users: string
    }
    reviews: {
      title: string
      subtitle: string
      items: {
        review1: {
          user: string
          position: string
          review: string
        }
        review2: {
          user: string
          position: string
          review: string
        }
        review3: {
          user: string
          position: string
          review: string
        }
        review4: {
          user: string
          position: string
          review: string
        }
        review5: {
          user: string
          position: string
          review: string
        }
        review6: {
          user: string
          position: string
          review: string
        }
      }
    }
    cta: {
      title: string
      subtitle: string
      button: string
    }
    support: {
      title: string
      subtitle: string
      onlineChat: {
        title: string
        description: string
        link: string
      }
      emailSupport: {
        title: string
        description: string
        link: string
      }
    }
    sections: {
      dataCenter: {
        badge: string
        title: string
        description: string
      }
      streaming: {
        badge: string
        title: string
        description: string
      }
      smartRouting: {
        title: string
        description: string
        features: {
          monitoring: string
          pathSelection: string
          failover: string
        }
      }
    }
    footer: {
      description: string
      quickLinks: {
        title: string
        home: string
        features: string
        pricing: string
        support: string
      }
      services: {
        title: string
        plans: string
        dashboard: string
        servers: string
        orders: string
      }
      contact: {
        title: string
      }
      copyright: string
    }
  }

  // Telegram相关
  telegram: {
    title: string
    menu: string
    bind: string
    bound: string
    group: string
    bindModal: {
      title: string
      description: string
      step1Title: string
      step1Description: string
      step2Title: string
      step2Description: string
      tip: string
      openTelegram: string
    }
  }

  [key: string]: any
}

// 当前语言状态
const currentLocale = ref<SupportedLocale>('zh-CN')

// 翻译消息存储
const messages = ref<Record<SupportedLocale, TranslationMessages>>({} as any)

// 获取浏览器语言
const getBrowserLanguage = (): SupportedLocale => {
  const browserLang = navigator.language || navigator.languages?.[0] || 'zh-CN'
  
  // 匹配支持的语言
  for (const lang of SUPPORTED_LANGUAGES) {
    if (browserLang.startsWith(lang.code.split('-')[0])) {
      return lang.code
    }
  }
  
  return 'zh-CN' // 默认中文
}

// 从本地存储获取语言设置
const getStoredLanguage = (): SupportedLocale => {
  try {
    const stored = localStorage.getItem('v2board_locale')
    if (stored && SUPPORTED_LANGUAGES.some(lang => lang.code === stored)) {
      return stored as SupportedLocale
    }
  } catch (error) {
    // console.warn('无法读取本地存储的语言设置:', error)
  }
  
  return getBrowserLanguage()
}

// 保存语言设置到本地存储
const saveLanguageToStorage = (locale: SupportedLocale): void => {
  try {
    localStorage.setItem('v2board_locale', locale)
  } catch (error) {
    // console.warn('无法保存语言设置到本地存储:', error)
  }
}

// 静态可分析的语言包加载映射（兼容 Vite 开发与生产构建）
const MESSAGE_LOADERS: Record<SupportedLocale, () => Promise<{ default: TranslationMessages }>> = {
  'zh-CN': () => import('./messages/zh-CN'),
  'zh-TW': () => import('./messages/zh-TW'),
  'en-US': () => import('./messages/en-US'),
  'ja-JP': () => import('./messages/ja-JP'),
  'ko-KR': () => import('./messages/ko-KR')
}

// 动态加载语言包
const loadLanguageMessages = async (locale: SupportedLocale): Promise<TranslationMessages> => {
  try {
    const loader = MESSAGE_LOADERS[locale] || MESSAGE_LOADERS['zh-CN']
    const module = await loader()
    return module.default
  } catch (error) {
    // 如果加载失败，尝试加载默认语言包
    if (locale !== 'zh-CN') {
      const defaultModule = await MESSAGE_LOADERS['zh-CN']()
      return defaultModule.default
    }

    throw error
  }
}

// 切换语言
const switchLanguage = async (locale: SupportedLocale): Promise<void> => {
  if (currentLocale.value === locale) {
    return // 相同语言，跳过
  }
  
  try {
    // console.log(`🌐 [i18n] 切换语言: ${currentLocale.value} → ${locale}`)
    
    // 加载语言包
    if (!messages.value[locale]) {
      const languageMessages = await loadLanguageMessages(locale)
      messages.value[locale] = languageMessages
    }
    
    // 更新当前语言
    currentLocale.value = locale
    
    // 保存到本地存储
    saveLanguageToStorage(locale)
    
    // 更新HTML lang属性
    document.documentElement.lang = locale
    
    // console.log(`✅ [i18n] 语言切换成功: ${locale}`)
  } catch (error) {
    // console.error(`❌ [i18n] 语言切换失败:`, error)
    throw error
  }
}

// 获取翻译文本的内部实现
const getTranslation = (key: string, params?: Record<string, any>): string => {
  const currentMessages = messages.value[currentLocale.value]
  if (!currentMessages) {
    // console.warn(`[i18n] 语言包 ${currentLocale.value} 未加载`)
    return key
  }

  // 支持嵌套键名，如 'common.confirm'
  const keys = key.split('.')
  let value: any = currentMessages

  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k]
    } else {
      // console.warn(`[i18n] 翻译键 "${key}" 在语言包 ${currentLocale.value} 中不存在`)
      return key
    }
  }

  if (typeof value !== 'string') {
    // console.warn(`[i18n] 翻译键 "${key}" 的值不是字符串`)
    return key
  }

  // 简单的参数替换
  if (params) {
    return value.replace(/\{(\w+)\}/g, (match, paramKey) => {
      return params[paramKey] !== undefined ? String(params[paramKey]) : match
    })
  }

  return value
}

// 获取翻译文本 - 响应式版本
const t = (key: string, params?: Record<string, any>) => {
  return computed(() => getTranslation(key, params))
}

// 获取翻译文本 - 直接返回字符串版本（用于模板）
const tString = (key: string, params?: Record<string, any>): string => {
  return getTranslation(key, params)
}

// 初始化多语言系统
const initializeI18n = async (): Promise<void> => {
  try {
    // console.log('🌐 [i18n] 初始化多语言系统...')
    
    // 获取初始语言
    const initialLocale = getStoredLanguage()
    
    // 加载初始语言包
    const initialMessages = await loadLanguageMessages(initialLocale)
    messages.value[initialLocale] = initialMessages
    
    // 设置当前语言
    currentLocale.value = initialLocale
    
    // 更新HTML lang属性
    document.documentElement.lang = initialLocale
    
    // console.log(`✅ [i18n] 多语言系统初始化完成，当前语言: ${initialLocale}`)
  } catch (error) {
    // console.error('❌ [i18n] 多语言系统初始化失败:', error)
    
    // 设置默认状态
    currentLocale.value = 'zh-CN'
    document.documentElement.lang = 'zh-CN'
  }
}

// 多语言 composable
export const useI18n = () => {
  // 当前语言配置
  const currentLanguageConfig = computed(() => {
    return SUPPORTED_LANGUAGES.find(lang => lang.code === currentLocale.value) || SUPPORTED_LANGUAGES[0]
  })
  
  // 是否为RTL语言
  const isRTL = computed(() => {
    return currentLanguageConfig.value.rtl || false
  })
  
  return {
    // 状态
    currentLocale: computed(() => currentLocale.value),
    currentLanguageConfig,
    supportedLanguages: SUPPORTED_LANGUAGES,
    isRTL,
    
    // 方法
    t,
    tString,
    switchLanguage,
    initializeI18n,
    
    // 工具方法
    isLanguageLoaded: (locale: SupportedLocale) => !!messages.value[locale],
    getLanguageConfig: (locale: SupportedLocale) => SUPPORTED_LANGUAGES.find(lang => lang.code === locale)
  }
}

// 全局单例实例
let globalI18n: ReturnType<typeof useI18n> | null = null

/**
 * 获取全局多语言实例
 * 确保整个应用使用同一个多语言状态
 */
export const useGlobalI18n = () => {
  if (!globalI18n) {
    globalI18n = useI18n()
  }
  return globalI18n
}

// 默认导出
export default useI18n
