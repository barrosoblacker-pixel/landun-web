declare global {
  interface Captcha4 {
    new (config: UserConfig): Captcha4Prototype;
    readonly prototype: Captcha4Prototype;
  }

  interface UserConfig {
    captchaId: string;
    product: string;
    language?: string;
    https?: boolean;
    protocol?: string;
    getType?: object;
  }

  interface ValidateResult {
    captcha_id: string;
    captcha_output: string;
    gen_time: string;
    lot_number: string;
    pass_token: string;
  }

  interface Captcha4Prototype {
    appendTo(selector: string): InstanceType<Captcha4>;
    onSuccess(callback: () => void): InstanceType<Captcha4>;
    getValidate(): ValidateResult | false;
    showCaptcha(): void;
    onReady(callback: () => void): InstanceType<Captcha4>;
    onNextReady(callback: () => void): InstanceType<Captcha4>;
    onFail(callback: () => void): InstanceType<Captcha4>;
    onError(callback: () => void): InstanceType<Captcha4>;
    onClose(callback: () => void): void;
    handleSuccess(): void;
    reset(): void;
    destroy(): void;
  }

  interface Window {
    initAlicom4: ((userConfig: UserConfig, callback: (captchaObj: InstanceType<Captcha4>) => void) => void) | undefined;
    captchaObj?: InstanceType<Captcha4>;
    Captcha4: Captcha4;
  }
}

export {};
