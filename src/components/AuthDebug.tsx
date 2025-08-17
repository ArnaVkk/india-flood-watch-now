import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const AuthDebug: React.FC = () => {
  const { user, loading, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    console.log('User signed out');
  };

  const checkSession = async () => {
    const { supabase } = await import('@/integrations/supabase/client');
    const { data: { session }, error } = await supabase.auth.getSession();
    console.log('Current session:', session);
    console.log('Session error:', error);
  };

  return (
    <Card className="w-full max-w-md mx-auto mt-4">
      <CardHeader>
        <CardTitle>🔍 Auth Debug Info</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div><strong>Loading:</strong></div>
          <div>{loading ? '✓ Yes' : '✗ No'}</div>
          
          <div><strong>User:</strong></div>
          <div>{user ? '✓ Authenticated' : '✗ Not authenticated'}</div>
          
          {user && (
            <>
              <div><strong>Email:</strong></div>
              <div className="truncate">{user.email}</div>
              
              <div><strong>Email Verified:</strong></div>
              <div>{user.email_confirmed_at ? '✓ Yes' : '✗ No'}</div>
              
              <div><strong>User ID:</strong></div>
              <div className="truncate text-xs">{user.id}</div>
            </>
          )}
        </div>
        
        <div className="flex gap-2">
          <Button onClick={checkSession} variant="outline" size="sm">
            Check Session
          </Button>
          {user && (
            <Button onClick={handleSignOut} variant="outline" size="sm">
              Sign Out
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AuthDebug;
