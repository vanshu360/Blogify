import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { authAPI } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function VerifyAccount() {
  const { token } = useParams();
  const { refreshProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        await authAPI.verifyAccount(token);
        setSuccess(true);
        await refreshProfile();
      } catch (e) {
        setError(e.response?.data?.detail || 'Verification failed');
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [token, refreshProfile]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center" data-testid="verify-loading">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying your account...</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center px-4" data-testid="verify-success">
        <div className="text-center">
          <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4" strokeWidth={1.5} />
          <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Account Verified!</h1>
          <p className="text-muted-foreground mb-6">Your account has been successfully verified.</p>
          <Link to="/user-profile"><Button data-testid="go-to-profile-button">Go to Profile</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4" data-testid="verify-error">
      <div className="text-center">
        <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" strokeWidth={1.5} />
        <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Verification Failed</h1>
        <p className="text-muted-foreground mb-6">{error}</p>
        <Link to="/user-profile"><Button variant="outline" data-testid="back-to-profile-button">Back to Profile</Button></Link>
      </div>
    </div>
  );
}
