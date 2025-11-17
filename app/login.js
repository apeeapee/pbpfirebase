// app/login.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { auth } from '../firebaseconfig';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { saveUser, getUser } from '../storage';

export default function Login() {
  const router = useRouter();

  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [checkingSession, setCheckingSession] = useState(true);
  const [loadingAction, setLoadingAction] = useState(false);

  // kalau sudah ada user tersimpan → langsung ke /home
  useEffect(() => {
    (async () => {
      try {
        const saved = await getUser();
        if (saved) {
          router.replace('/home');
        }
      } catch (e) {
        console.log('Error reading user from storage:', e);
      } finally {
        setCheckingSession(false);
      }
    })();
  }, []);

  const validateInput = () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      alert('Email tidak boleh kosong.');
      return null;
    }

    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      alert('Format email tidak valid. Contoh: nama@gmail.com');
      return null;
    }

    if (!password) {
      alert('Password tidak boleh kosong.');
      return null;
    }

    if (password.length < 6) {
      alert('Password minimal 6 karakter.');
      return null;
    }

    return trimmedEmail;
  };

  const handleSubmit = async () => {
    const validEmail = validateInput();
    if (!validEmail) return;

    try {
      setLoadingAction(true);

      let res;
      if (mode === 'login') {
        res = await signInWithEmailAndPassword(auth, validEmail, password);
      } else {
        res = await createUserWithEmailAndPassword(auth, validEmail, password);
      }

      await saveUser(res.user);
      router.replace('/home');
    } catch (e) {
      console.log(e);
      alert(e.message);
    } finally {
      setLoadingAction(false);
    }
  };

  if (checkingSession) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
        <Text style={{ marginTop: 8 }}>Memeriksa sesi login...</Text>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={['#0f172a', '#1f2937', '#0f172a']}
      style={{ flex: 1 }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          {/* Title */}
          <Text style={styles.appTitle}>Tugas PBP Firebase</Text>
          <Text style={styles.subtitle}>
            Masuk untuk mengelola data mahasiswa
          </Text>

          {/* Card */}
          <View style={styles.card}>
            {/* Toggle Login / Register */}
            <View style={styles.switchRow}>
              <TouchableOpacity
                style={[
                  styles.switchButton,
                  mode === 'login' && styles.switchButtonActive,
                ]}
                onPress={() => setMode('login')}
              >
                <Text
                  style={[
                    styles.switchText,
                    mode === 'login' && styles.switchTextActive,
                  ]}
                >
                  Login
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.switchButton,
                  mode === 'register' && styles.switchButtonActive,
                ]}
                onPress={() => setMode('register')}
              >
                <Text
                  style={[
                    styles.switchText,
                    mode === 'register' && styles.switchTextActive,
                  ]}
                >
                  Register
                </Text>
              </TouchableOpacity>
            </View>

            {/* Input */}
            <Text style={styles.label}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="nama@example.com"
              placeholderTextColor="#9ca3af"
              style={styles.input}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="Minimal 6 karakter"
              placeholderTextColor="#9ca3af"
              style={styles.input}
            />

            {/* Button */}
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loadingAction}
              style={[
                styles.submitButton,
                loadingAction && { opacity: 0.7 },
              ]}
            >
              {loadingAction ? (
                <ActivityIndicator color="#f9fafb" />
              ) : (
                <Text style={styles.submitText}>
                  {mode === 'login' ? 'Masuk' : 'Daftar'}
                </Text>
              )}
            </TouchableOpacity>

            {/* Helper text */}
            <Text style={styles.helperText}>
              {mode === 'login'
                ? 'Belum punya akun? '
                : 'Sudah punya akun? '}
              <Text
                style={styles.helperLink}
                onPress={() =>
                  setMode((prev) => (prev === 'login' ? 'register' : 'login'))
                }
              >
                {mode === 'login' ? 'Daftar sekarang' : 'Masuk di sini'}
              </Text>
            </Text>
          </View>

          {/* Footer kecil */}
          <Text style={styles.footer}>
            Dibuat dengan React Native + Firebase
          </Text>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: '#020617',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
  },
  appTitle: {
    color: '#e5e7eb',
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#020617',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 8,
  },
  switchRow: {
    flexDirection: 'row',
    backgroundColor: '#0b1220',
    borderRadius: 999,
    padding: 4,
    marginBottom: 16,
  },
  switchButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: 'center',
  },
  switchButtonActive: {
    backgroundColor: '#22c55e',
  },
  switchText: {
    color: '#9ca3af',
    fontSize: 14,
    fontWeight: '500',
  },
  switchTextActive: {
    color: '#020617',
    fontWeight: '600',
  },
  label: {
    color: '#e5e7eb',
    fontSize: 14,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#1f2937',
    backgroundColor: '#020617',
    color: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 6,
  },
  submitButton: {
    marginTop: 18,
    backgroundColor: '#22c55e',
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitText: {
    color: '#020617',
    fontSize: 16,
    fontWeight: '700',
  },
  helperText: {
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 13,
  },
  helperLink: {
    color: '#22c55e',
    fontWeight: '600',
  },
  footer: {
    color: '#6b7280',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 20,
  },
});
