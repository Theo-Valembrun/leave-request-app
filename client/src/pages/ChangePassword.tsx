import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { 
  Lock, 
  Eye, 
  EyeOff, 
  Shield, 
  Check, 
  X, 
  AlertTriangle,
  KeyRound 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore, useTranslation, usePreferencesStore } from '@/stores';
import { Button, Input, Card, CardHeader, CardTitle, CardContent } from '@/components/ui';

// ============================================================================
// PASSWORD VALIDATION SCHEMA
// ============================================================================

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Must contain at least one number')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Must contain at least one special character'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type PasswordFormData = z.infer<typeof passwordSchema>;

// ============================================================================
// PASSWORD STRENGTH INDICATOR
// ============================================================================

function PasswordStrengthIndicator({ password }: { password: string }) {
  const { language } = usePreferencesStore();
  
  const requirements = [
    { 
      test: password.length >= 8, 
      labelEn: 'At least 8 characters',
      labelFr: 'Au moins 8 caractères'
    },
    { 
      test: /[A-Z]/.test(password), 
      labelEn: 'One uppercase letter',
      labelFr: 'Une lettre majuscule'
    },
    { 
      test: /[a-z]/.test(password), 
      labelEn: 'One lowercase letter',
      labelFr: 'Une lettre minuscule'
    },
    { 
      test: /[0-9]/.test(password), 
      labelEn: 'One number',
      labelFr: 'Un chiffre'
    },
    { 
      test: /[!@#$%^&*(),.?":{}|<>]/.test(password), 
      labelEn: 'One special character',
      labelFr: 'Un caractère spécial'
    },
  ];
  
  const strength = requirements.filter(r => r.test).length;
  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-lime-500', 'bg-green-500'];
  const strengthLabels = {
    en: ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'],
    fr: ['Très faible', 'Faible', 'Moyen', 'Bon', 'Fort'],
  };
  
  return (
    <div className="space-y-3">
      {/* Strength bar */}
      <div className="space-y-1">
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-colors',
                i < strength ? strengthColors[strength - 1] : 'bg-slate-200 dark:bg-slate-700'
              )}
            />
          ))}
        </div>
        {password && (
          <p className={cn(
            'text-xs font-medium',
            strength <= 2 ? 'text-red-500' : strength <= 3 ? 'text-yellow-500' : 'text-green-500'
          )}>
            {language === 'fr' ? strengthLabels.fr[strength - 1] : strengthLabels.en[strength - 1] || ''}
          </p>
        )}
      </div>
      
      {/* Requirements checklist */}
      <div className="grid grid-cols-1 gap-1.5">
        {requirements.map((req, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            {req.test ? (
              <Check className="h-3.5 w-3.5 text-green-500" />
            ) : (
              <X className="h-3.5 w-3.5 text-slate-300" />
            )}
            <span className={cn(
              req.test ? 'text-green-600 dark:text-green-400' : 'text-slate-500'
            )}>
              {language === 'fr' ? req.labelFr : req.labelEn}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// CHANGE PASSWORD PAGE
// ============================================================================

export function ChangePassword() {
  const navigate = useNavigate();
  const { language } = usePreferencesStore();
  const { user, logout } = useAuthStore();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });
  
  const watchedNewPassword = watch('newPassword');
  
  // Translations
  const t = {
    title: {
      en: 'Change Password',
      fr: 'Changer le mot de passe',
    },
    subtitle: {
      en: 'You must create a new password to continue',
      fr: 'Vous devez créer un nouveau mot de passe pour continuer',
    },
    forced: {
      en: 'For security reasons, you need to change your password before accessing the system.',
      fr: 'Pour des raisons de sécurité, vous devez changer votre mot de passe avant d\'accéder au système.',
    },
    currentPassword: {
      en: 'Current Password',
      fr: 'Mot de passe actuel',
    },
    newPassword: {
      en: 'New Password',
      fr: 'Nouveau mot de passe',
    },
    confirmPassword: {
      en: 'Confirm New Password',
      fr: 'Confirmer le nouveau mot de passe',
    },
    submit: {
      en: 'Change Password',
      fr: 'Changer le mot de passe',
    },
    cancel: {
      en: 'Cancel & Logout',
      fr: 'Annuler et se déconnecter',
    },
    success: {
      en: 'Password changed successfully!',
      fr: 'Mot de passe modifié avec succès !',
    },
    error: {
      en: 'Failed to change password. Please try again.',
      fr: 'Échec du changement de mot de passe. Veuillez réessayer.',
    },
  };
  
  const onSubmit = async (data: PasswordFormData) => {
    setIsSubmitting(true);
    
    try {
      // API call to change password
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
          confirmPassword: data.confirmPassword,
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Update token if returned
        if (result.data.token) {
          localStorage.setItem('token', result.data.token);
        }
        
        toast.success(t.success[language]);
        navigate('/dashboard');
      } else {
        toast.error(result.error?.messageEn || t.error[language]);
      }
    } catch (error) {
      console.error('Change password error:', error);
      toast.error(t.error[language]);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleCancel = () => {
    logout();
    navigate('/login');
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm dark:bg-slate-900/80">
          <CardHeader className="text-center pb-2">
            {/* Icon */}
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30">
              <KeyRound className="h-8 w-8 text-amber-600 dark:text-amber-400" />
            </div>
            
            <CardTitle className="text-2xl font-bold text-slate-900 dark:text-white">
              {t.title[language]}
            </CardTitle>
            
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              {t.subtitle[language]}
            </p>
          </CardHeader>
          
          <CardContent>
            {/* Security notice */}
            <div className="mb-6 flex items-start gap-3 rounded-lg bg-amber-50 p-4 dark:bg-amber-900/20">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800 dark:text-amber-200">
                {t.forced[language]}
              </p>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Current Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t.currentPassword[language]}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    {...register('currentPassword')}
                    className={cn(
                      'w-full pl-10 pr-10 py-2.5 rounded-lg border bg-white dark:bg-slate-800',
                      'focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                      'dark:border-slate-600 dark:text-white',
                      errors.currentPassword && 'border-red-500'
                    )}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.currentPassword && (
                  <p className="text-xs text-red-500">{errors.currentPassword.message}</p>
                )}
              </div>
              
              {/* New Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t.newPassword[language]}
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    {...register('newPassword')}
                    className={cn(
                      'w-full pl-10 pr-10 py-2.5 rounded-lg border bg-white dark:bg-slate-800',
                      'focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                      'dark:border-slate-600 dark:text-white',
                      errors.newPassword && 'border-red-500'
                    )}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.newPassword && (
                  <p className="text-xs text-red-500">{errors.newPassword.message}</p>
                )}
                
                {/* Password strength indicator */}
                {watchedNewPassword && (
                  <div className="mt-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                    <PasswordStrengthIndicator password={watchedNewPassword} />
                  </div>
                )}
              </div>
              
              {/* Confirm Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t.confirmPassword[language]}
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...register('confirmPassword')}
                    className={cn(
                      'w-full pl-10 pr-10 py-2.5 rounded-lg border bg-white dark:bg-slate-800',
                      'focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                      'dark:border-slate-600 dark:text-white',
                      errors.confirmPassword && 'border-red-500'
                    )}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>
                )}
              </div>
              
              {/* Actions */}
              <div className="flex flex-col gap-3 pt-4">
                <Button
                  type="submit"
                  className="w-full"
                  isLoading={isSubmitting}
                >
                  {t.submit[language]}
                </Button>
                
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full text-slate-500"
                  onClick={handleCancel}
                >
                  {t.cancel[language]}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        
        {/* User info */}
        {user && (
          <p className="text-center text-sm text-slate-500 mt-4">
            {language === 'fr' ? 'Connecté en tant que' : 'Logged in as'}{' '}
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {user.firstName} {user.lastName}
            </span>
          </p>
        )}
      </motion.div>
    </div>
  );
}

export default ChangePassword;
