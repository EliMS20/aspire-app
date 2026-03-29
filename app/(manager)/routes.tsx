import React, { useEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useManagerStore } from '../../store/managerStore';

function requiredPrompt(label: string, initial = '') {
  while (true) {
    const value = window.prompt(label, initial);
    if (value === null) return null;
    if (!value.trim()) {
      window.alert(`${label} is required.`);
      continue;
    }
    return value.trim();
  }
}

export default function RoutesScreen() {
  const routes = useManagerStore((state) => state.routes);
  const fetchRoutes = useManagerStore((state) => state.fetchRoutes);
  const createRoute = useManagerStore((state) => state.createRoute);
  const updateRoute = useManagerStore((state) => state.updateRoute);
  const deleteRoute = useManagerStore((state) => state.deleteRoute);

  useEffect(() => {
    fetchRoutes();
  }, []);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-sky-700">
      <View className="flex-1 bg-gray-50">
        <ScrollView className="flex-1">
          <View className="bg-sky-700 px-6 pt-6 pb-8">
            <Text className="text-2xl font-semibold text-white">Routes</Text>
            <Text className="text-sm text-white/90 mt-2">Manage pickup routes, vehicles, and assigned children</Text>
          </View>

          <View className="px-6 -mt-4">
            <TouchableOpacity
              className="bg-sky-600 rounded px-4 py-3 items-center mb-4"
              onPress={async () => {
                const license_plate = requiredPrompt('License plate:');
                if (license_plate === null) return;
                const employee_id = requiredPrompt('Employee ID:');
                if (employee_id === null) return;
                const start_address = requiredPrompt('Start address:');
                if (start_address === null) return;
                const end_address = requiredPrompt('End address:');
                if (end_address === null) return;
                const childIdsText = requiredPrompt('Child IDs to pick up, comma separated:', '');
                if (childIdsText === null) return;

                const child_ids = childIdsText
                  .split(',')
                  .map((x) => Number(x.trim()))
                  .filter((x) => !Number.isNaN(x));

                try {
                  await createRoute({
                    license_plate,
                    employee_id: Number(employee_id),
                    start_address,
                    end_address,
                    child_ids,
                  });
                  window.alert('Route created.');
                } catch (e: any) {
                  window.alert(e.message);
                }
              }}
            >
              <Text className="text-white font-semibold">+ Add Route</Text>
            </TouchableOpacity>

            <View className="pb-8">
              {routes.map((route: any) => (
                <View key={`${route.license_plate}-${route.employee_id}`} className="bg-white rounded-xl shadow-md p-5 mb-3">
                  <Text className="font-semibold text-gray-900">
                    {route.license_plate} · Employee #{route.employee_id}
                  </Text>
                  <Text className="text-sm text-gray-600">
                    Driver: {route.first_name} {route.last_name}
                  </Text>
                  <Text className="text-sm text-gray-600">
                    {route.start_address} → {route.end_address}
                  </Text>
                  <Text className="text-sm text-gray-600 mt-1">
                    Child IDs: {route.child_ids || 'None'}
                  </Text>

                  <View className="flex-row gap-3 mt-4">
                    <TouchableOpacity
                      className="bg-amber-500 rounded px-4 py-2"
                      onPress={async () => {
                        const start_address = requiredPrompt('Edit start address:', route.start_address);
                        if (start_address === null) return;
                        const end_address = requiredPrompt('Edit end address:', route.end_address);
                        if (end_address === null) return;
                        const childIdsText = requiredPrompt('Edit child IDs, comma separated:', route.child_ids || '');
                        if (childIdsText === null) return;

                        const child_ids = childIdsText
                          .split(',')
                          .map((x: string) => Number(x.trim()))
                          .filter((x: number) => !Number.isNaN(x));

                        try {
                          await updateRoute({
                            license_plate: route.license_plate,
                            employee_id: route.employee_id,
                            start_address,
                            end_address,
                            child_ids,
                          });
                          window.alert('Route updated.');
                        } catch (e: any) {
                          window.alert(e.message);
                        }
                      }}
                    >
                      <Text className="text-white font-semibold">Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      className="bg-red-600 rounded px-4 py-2"
                      onPress={async () => {
                        if (!window.confirm('Delete this route?')) return;

                        try {
                          await deleteRoute({
                            license_plate: route.license_plate,
                            employee_id: route.employee_id,
                          });
                          window.alert('Route deleted.');
                        } catch (e: any) {
                          window.alert(e.message);
                        }
                      }}
                    >
                      <Text className="text-white font-semibold">Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}