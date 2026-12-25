import { Injectable, inject, signal } from '@angular/core';
import { ToastService } from './toast.service';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type BrowserGuideKey =
  | 'safari-ios'
  | 'chrome-ios'
  | 'firefox-ios'
  | 'edge-ios'
  | 'chrome-android'
  | 'samsung-android'
  | 'edge-android'
  | 'firefox-android'
  | 'opera-android'
  | 'chrome-desktop'
  | 'edge-desktop'
  | 'safari-desktop'
  | 'firefox-desktop'
  | 'in-app';

export type GuideCategory = 'android' | 'ios' | 'desktop';

export interface BrowserEnvironment {
  guideKey: BrowserGuideKey;
  category: GuideCategory;
  label: string;
  isInApp: boolean;
  isStandalone: boolean;
}

@Injectable({ providedIn: 'root' })
export class PwaService {
  private readonly toast = inject(ToastService);
  private deferredPrompt: BeforeInstallPromptEvent | null = null;

  readonly isModalOpen = signal(false);

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeinstallprompt', (e: Event) => {
        e.preventDefault();
        this.deferredPrompt = e as BeforeInstallPromptEvent;
      });
    }
  }

  isIOS(): boolean {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent;
    const isTouchMac = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    return /iPad|iPhone|iPod/.test(ua) || isTouchMac;
  }

  isStandalone(): boolean {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
    const navStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const displayStandalone = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
    return navStandalone || displayStandalone;
  }

  detectEnvironment(): BrowserEnvironment {
    const isStandalone = this.isStandalone();

    if (typeof navigator === 'undefined') {
      return {
        guideKey: 'chrome-android',
        category: 'android',
        label: 'Google Chrome',
        isInApp: false,
        isStandalone,
      };
    }

    const ua = navigator.userAgent;
    const isIos = this.isIOS();
    const isAndroid = /Android/i.test(ua);
    const isInApp = /FBAN|FBAV|Instagram|WhatsApp|Line\/|MicroMessenger|wv\)/i.test(ua);

    if (isInApp) {
      return {
        guideKey: 'in-app',
        category: isIos ? 'ios' : 'android',
        label: 'Navegador interno (app)',
        isInApp: true,
        isStandalone,
      };
    }

    if (isIos) {
      if (/CriOS/i.test(ua)) {
        return { guideKey: 'chrome-ios', category: 'ios', label: 'Chrome no iPhone/iPad', isInApp: false, isStandalone };
      }
      if (/FxiOS/i.test(ua)) {
        return { guideKey: 'firefox-ios', category: 'ios', label: 'Firefox no iPhone/iPad', isInApp: false, isStandalone };
      }
      if (/EdgiOS/i.test(ua)) {
        return { guideKey: 'edge-ios', category: 'ios', label: 'Edge no iPhone/iPad', isInApp: false, isStandalone };
      }
      return { guideKey: 'safari-ios', category: 'ios', label: 'Safari no iPhone/iPad', isInApp: false, isStandalone };
    }

    if (isAndroid) {
      if (/SamsungBrowser/i.test(ua)) {
        return { guideKey: 'samsung-android', category: 'android', label: 'Samsung Internet', isInApp: false, isStandalone };
      }
      if (/EdgA/i.test(ua)) {
        return { guideKey: 'edge-android', category: 'android', label: 'Edge no Android', isInApp: false, isStandalone };
      }
      if (/Firefox/i.test(ua)) {
        return { guideKey: 'firefox-android', category: 'android', label: 'Firefox no Android', isInApp: false, isStandalone };
      }
      if (/OPR|Opera/i.test(ua)) {
        return { guideKey: 'opera-android', category: 'android', label: 'Opera no Android', isInApp: false, isStandalone };
      }
      return { guideKey: 'chrome-android', category: 'android', label: 'Chrome no Android', isInApp: false, isStandalone };
    }

    if (/Edg\//i.test(ua)) {
      return { guideKey: 'edge-desktop', category: 'desktop', label: 'Microsoft Edge', isInApp: false, isStandalone };
    }
    if (/Firefox\//i.test(ua)) {
      return { guideKey: 'firefox-desktop', category: 'desktop', label: 'Firefox (Desktop)', isInApp: false, isStandalone };
    }
    if (/Chrome\//i.test(ua) && !/OPR\//i.test(ua)) {
      return { guideKey: 'chrome-desktop', category: 'desktop', label: 'Google Chrome', isInApp: false, isStandalone };
    }
    if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) {
      return { guideKey: 'safari-desktop', category: 'desktop', label: 'Safari (Mac)', isInApp: false, isStandalone };
    }

    return { guideKey: 'chrome-desktop', category: 'desktop', label: 'Navegador atual', isInApp: false, isStandalone };
  }

  async promptInstallOrOpenModal(): Promise<void> {
    if (this.deferredPrompt) {
      await this.deferredPrompt.prompt();
      const choice = await this.deferredPrompt.userChoice;
      this.deferredPrompt = null;
      if (choice.outcome === 'accepted') {
        this.toast.show('App instalado na tela inicial!');
        return;
      }
    }
    this.openModal();
  }

  openModal(): void {
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
  }
}
