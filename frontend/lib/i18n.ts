export const en = {
  nav: {
    dashboard: 'Dashboard',
    lessons: 'Learn',
    coach: 'AI Coach',
    simulator: 'Simulator',
    admin: 'Admin',
  },
  auth: {
    login: 'Login',
    register: 'Register',
    email: 'Email',
    password: 'Password',
    name: 'Name',
    age: 'Age',
    confirmPassword: 'Confirm Password',
    forgotPassword: 'Forgot Password?',
    noAccount: "Don't have an account?",
    haveAccount: 'Already have an account?',
    loginSuccess: 'Login successful!',
    registerSuccess: 'Registration successful!',
  },
  common: {
    loading: 'Loading...',
    error: 'Something went wrong',
    success: 'Success!',
    submit: 'Submit',
    cancel: 'Cancel',
    close: 'Close',
    next: 'Next',
    back: 'Back',
  },
};

export const hi = {
  nav: {
    dashboard: 'डैशबोर्ड',
    lessons: 'सीखें',
    coach: 'AI कोच',
    simulator: 'सिमुलेटर',
    admin: 'admin',
  },
  auth: {
    login: 'लॉगिन',
    register: 'रजिस्टर करें',
    email: 'ईमेल',
    password: 'पासवर्ड',
    name: 'नाम',
    age: 'उम्र',
    confirmPassword: 'पासवर्ड की पुष्टि करें',
    forgotPassword: 'पासवर्ड भूल गए?',
    noAccount: 'खाता नहीं है?',
    haveAccount: 'पहले से खाता है?',
    loginSuccess: 'लॉगिन सफल!',
    registerSuccess: 'रजिस्ट्रेशन सफल!',
  },
  common: {
    loading: 'लोड हो रहा है...',
    error: 'कुछ गलत हो गया',
    success: 'सफल!',
    submit: 'जमा करें',
    cancel: 'रद्द करें',
    close: 'बंद करें',
    next: 'अगला',
    back: 'वापस',
  },
};

export const ml = {
  nav: {
    dashboard: 'ഡാഷ്‌ബോർഡ്',
    lessons: 'പഠിക്കുക',
    coach: 'AI കോച്ച്',
    simulator: 'സിമുലേറ്റർ',
    admin: 'അഡ്മിൻ',
  },
  auth: {
    login: 'ലോഗിൻ ചെയ്യുക',
    register: 'രജിസ്റ്റർ ചെയ്യുക',
    email: 'ഇമെയിൽ',
    password: 'പാസ്‌വേഡ്',
    name: 'പേര്',
    age: 'പ്രായം',
    confirmPassword: 'പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക',
    forgotPassword: 'പാസ്‌വേഡ് മറന്നുവോ?',
    noAccount: 'പ്രകാരമില്ലേ?',
    haveAccount: 'ഇതിനകം പ്രകാരമുണ്ടോ?',
    loginSuccess: 'ലോഗിൻ വിജയകരമായി!',
    registerSuccess: 'രജിസ്ട്രേഷൻ വിജയകരമായി!',
  },
  common: {
    loading: 'ലോഡ് ചെയ്യുന്നു...',
    error: 'എന്തോ കുഴപ്പം സംഭവിച്ചു',
    success: 'വിജയം!',
    submit: 'സമർപ്പിക്കുക',
    cancel: 'റദ്ദാക്കുക',
    close: 'അടയ്ക്കുക',
    next: 'അടുത്തത്',
    back: 'തിരികെ',
  },
};

export const translations = { en, hi, ml };

export function t(key: string, language: string = 'en'): string {
  const keys = key.split('.');
  let obj: any = translations[language as keyof typeof translations] || translations.en;

  for (const k of keys) {
    obj = obj?.[k];
  }

  return obj || key;
}
