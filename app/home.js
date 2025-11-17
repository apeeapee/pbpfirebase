import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { db, auth } from '../firebaseconfig';
import { collection, addDoc, onSnapshot } from 'firebase/firestore';
import { getUser, clearUser } from '../storage';
import { signOut } from 'firebase/auth';

export default function Home() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const [nama, setNama] = useState('');
  const [nim, setNim] = useState('');
  const [prodi, setProdi] = useState('');
  const [mahasiswaList, setMahasiswaList] = useState([]);
  const [saving, setSaving] = useState(false);

  // cek user dari SecureStore
  useEffect(() => {
    (async () => {
      const saved = await getUser();
      if (!saved) {
        router.replace('/login');
      } else {
        setUser(saved);
      }
      setLoadingUser(false);
    })();
  }, []);

  // fetch data mahasiswa dari Firestore (realtime)
  useEffect(() => {
    const q = collection(db, 'mahasiswa');
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMahasiswaList(data);
    });
    return unsub;
  }, []);

  const tambahMahasiswa = async () => {
    if (!nama || !nim || !prodi) {
      alert('Lengkapi semua field dulu.');
      return;
    }

    try {
      setSaving(true);
      await addDoc(collection(db, 'mahasiswa'), {
        nama,
        nim,
        prodi,
        createdBy: user?.uid ?? null,
        createdAt: new Date(),
      });
      setNama('');
      setNim('');
      setProdi('');
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await clearUser();
    try {
      await signOut(auth);
    } catch (e) {
      console.log('SignOut error:', e);
    }
    router.replace('/login');
  };

  if (loadingUser) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
        <Text style={{ marginTop: 8 }}>Memuat data pengguna...</Text>
      </View>
    );
  }

  if (!user) {
    return null; // sudah di-redirect ke login, ini cuma fallback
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
          {/* Header */}
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.greeting}>Hai, {user.email}</Text>
              <Text style={styles.headerSubtitle}>
                Kelola data mahasiswa kamu di sini
              </Text>
            </View>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>

          {/* Isi utama pakai ScrollView*/}
          <ScrollView
            style={{ marginTop: 16 }}
            contentContainerStyle={{ paddingBottom: 40 }}
          >
            {/* Card Form */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Tambah Data Mahasiswa</Text>

              <Text style={styles.label}>Nama</Text>
              <TextInput
                value={nama}
                onChangeText={setNama}
                placeholder="Nama lengkap"
                placeholderTextColor="#9ca3af"
                style={styles.input}
              />

              <Text style={styles.label}>NIM</Text>
              <TextInput
                value={nim}
                onChangeText={setNim}
                placeholder="Contoh: 24060123xxxx"
                placeholderTextColor="#9ca3af"
                style={styles.input}
              />

              <Text style={styles.label}>Prodi</Text>
              <TextInput
                value={prodi}
                onChangeText={setProdi}
                placeholder="Informatika / dll"
                placeholderTextColor="#9ca3af"
                style={styles.input}
              />

              <TouchableOpacity
                style={[styles.submitButton, saving && { opacity: 0.7 }]}
                onPress={tambahMahasiswa}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#020617" />
                ) : (
                  <Text style={styles.submitText}>Simpan</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Card List */}
            <View style={[styles.card, { marginTop: 20 }]}>
              <Text style={styles.cardTitle}>List Mahasiswa</Text>

              {mahasiswaList.length === 0 ? (
                <Text style={styles.emptyText}>
                  Belum ada data. Tambah data mahasiswa terlebih dahulu.
                </Text>
              ) : (
                <FlatList
                  data={mahasiswaList}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false} // karena sudah di dalam ScrollView
                  renderItem={({ item }) => (
                    <View style={styles.listItem}>
                      <View>
                        <Text style={styles.listName}>{item.nama}</Text>
                        <Text style={styles.listSub}>
                          NIM: {item.nim} • Prodi: {item.prodi}
                        </Text>
                      </View>
                    </View>
                  )}
                />
              )}
            </View>
          </ScrollView>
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
    paddingTop: 60,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    color: '#e5e7eb',
    fontSize: 20,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#9ca3af',
    marginTop: 4,
    fontSize: 13,
  },
  logoutButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#4b5563',
  },
  logoutText: {
    color: '#e5e7eb',
    fontSize: 12,
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#020617',
    borderRadius: 20,
    padding: 18,
    marginTop: 12,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 8,
  },
  cardTitle: {
    color: '#e5e7eb',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  label: {
    color: '#e5e7eb',
    fontSize: 13,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#1f2937',
    backgroundColor: '#020617',
    color: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 6,
  },
  submitButton: {
    marginTop: 16,
    backgroundColor: '#22c55e',
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: 'center',
  },
  submitText: {
    color: '#020617',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    color: '#9ca3af',
    fontSize: 13,
  },
  listItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#111827',
  },
  listName: {
    color: '#e5e7eb',
    fontSize: 15,
    fontWeight: '600',
  },
  listSub: {
    color: '#9ca3af',
    fontSize: 12,
    marginTop: 2,
  },
});
