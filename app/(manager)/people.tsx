import React, { useEffect, useState } from 'react';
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

function optionalPrompt(label: string, initial = '') {
  const value = window.prompt(label, initial);
  if (value === null) return null;
  return value.trim();
}

export default function PeopleScreen() {
  const [section, setSection] = useState<'employees' | 'parents' | 'children'>('employees');

  const employees = useManagerStore((state) => state.employees);
  const parents = useManagerStore((state) => state.parents);
  const children = useManagerStore((state) => state.children);

  const fetchEmployees = useManagerStore((state) => state.fetchEmployees);
  const fetchParents = useManagerStore((state) => state.fetchParents);
  const fetchChildren = useManagerStore((state) => state.fetchChildren);

  const createEmployee = useManagerStore((state) => state.createEmployee);
  const updateEmployee = useManagerStore((state) => state.updateEmployee);
  const deleteEmployee = useManagerStore((state) => state.deleteEmployee);

  const createParent = useManagerStore((state) => state.createParent);
  const updateParent = useManagerStore((state) => state.updateParent);
  const deleteParent = useManagerStore((state) => state.deleteParent);

  const createChild = useManagerStore((state) => state.createChild);
  const updateChild = useManagerStore((state) => state.updateChild);
  const deleteChild = useManagerStore((state) => state.deleteChild);

  const assignChildToParent = useManagerStore((state) => state.assignChildToParent);
  const unassignChildFromParent = useManagerStore((state) => state.unassignChildFromParent);

  const divisionParents = useManagerStore((state) => state.divisionParents);
  const fetchParentsWithAllChildren = useManagerStore((state) => state.fetchParentsWithAllChildren);
  const divisionQueryRan = useManagerStore((state) => state.divisionQueryRan);

  useEffect(() => {
    fetchEmployees();
    fetchParents();
    fetchChildren();
  }, []);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-emerald-700">
      <View className="flex-1 bg-gray-50">
        <ScrollView className="flex-1">
          <View className="bg-emerald-700 px-6 pt-6 pb-8">
            <Text className="text-2xl font-semibold text-white">People</Text>
            <Text className="text-sm text-white/90 mt-2">Manage employees, parents, children, and child-parent assignments</Text>
          </View>

          <View className="px-6 -mt-4">
            <View className="bg-white rounded-xl shadow-md p-4 mb-4">
              <View className="flex-row gap-3">
                <TouchableOpacity className={`px-4 py-2 rounded ${section === 'employees' ? 'bg-emerald-600' : 'bg-gray-200'}`} onPress={() => setSection('employees')}>
                  <Text className={section === 'employees' ? 'text-white font-semibold' : 'text-gray-800'}>Employees</Text>
                </TouchableOpacity>

                <TouchableOpacity className={`px-4 py-2 rounded ${section === 'parents' ? 'bg-emerald-600' : 'bg-gray-200'}`} onPress={() => setSection('parents')}>
                  <Text className={section === 'parents' ? 'text-white font-semibold' : 'text-gray-800'}>Parents</Text>
                </TouchableOpacity>

                <TouchableOpacity className={`px-4 py-2 rounded ${section === 'children' ? 'bg-emerald-600' : 'bg-gray-200'}`} onPress={() => setSection('children')}>
                  <Text className={section === 'children' ? 'text-white font-semibold' : 'text-gray-800'}>Children</Text>
                </TouchableOpacity>
              </View>
            </View>

            {section === 'employees' && (
              <View className="pb-8">
                <TouchableOpacity
                  className="bg-emerald-600 rounded px-4 py-3 items-center mb-4"
                  onPress={async () => {
                    const first_name = requiredPrompt('Employee first name:');
                    if (first_name === null) return;
                    const last_name = requiredPrompt('Employee last name:');
                    if (last_name === null) return;
                    const email = requiredPrompt('Employee email:');
                    if (email === null) return;
                    const phone_number = requiredPrompt('Employee phone number:');
                    if (phone_number === null) return;
                    const isManagerText = requiredPrompt('Is this employee a manager? Type yes or no:', 'no');
                    if (isManagerText === null) return;

                    try {
                      await createEmployee({
                        first_name,
                        last_name,
                        email,
                        phone_number,
                        is_manager: isManagerText.toLowerCase() === 'yes',
                      });
                      window.alert('Employee created.');
                    } catch (e: any) {
                      window.alert(e.message);
                    }
                  }}
                >
                  <Text className="text-white font-semibold">+ Add Employee</Text>
                </TouchableOpacity>

                {employees.map((employee: any) => (
                  <View key={employee.employee_id} className="bg-white rounded-xl shadow-md p-5 mb-3">
                    <Text className="font-semibold text-gray-900">
                      {employee.first_name} {employee.last_name}
                    </Text>
                    <Text className="text-sm text-gray-600">{employee.email}</Text>
                    <Text className="text-sm text-gray-600">{employee.phone_number}</Text>
                    <Text className="text-sm text-gray-600 mt-1">
                      {employee.is_manager ? 'Manager' : 'Employee'}
                    </Text>

                    <View className="flex-row gap-3 mt-4">
                      <TouchableOpacity
                        className="bg-amber-500 rounded px-4 py-2"
                        onPress={async () => {
                          const first_name = requiredPrompt('Edit first name:', employee.first_name);
                          if (first_name === null) return;
                          const last_name = requiredPrompt('Edit last name:', employee.last_name);
                          if (last_name === null) return;
                          const email = requiredPrompt('Edit email:', employee.email);
                          if (email === null) return;
                          const phone_number = requiredPrompt('Edit phone number:', employee.phone_number);
                          if (phone_number === null) return;
                          const isManagerText = requiredPrompt('Is manager? yes or no:', employee.is_manager ? 'yes' : 'no');
                          if (isManagerText === null) return;

                          try {
                            await updateEmployee(employee.employee_id, {
                              first_name,
                              last_name,
                              email,
                              phone_number,
                              is_manager: isManagerText.toLowerCase() === 'yes',
                            });
                            window.alert('Employee updated.');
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
                          if (!window.confirm('Delete this employee?')) return;
                          try {
                            await deleteEmployee(employee.employee_id);
                            window.alert('Employee deleted.');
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
            )}

            {section === 'parents' && (
              <View className="pb-8">
                <TouchableOpacity
                  className="bg-emerald-600 rounded px-4 py-3 items-center mb-4"
                  onPress={async () => {
                    const first_name = requiredPrompt('Parent first name:');
                    if (first_name === null) return;
                    const last_name = requiredPrompt('Parent last name:');
                    if (last_name === null) return;
                    const email = requiredPrompt('Parent email:');
                    if (email === null) return;
                    const phone_number = requiredPrompt('Parent phone number:');
                    if (phone_number === null) return;
                    const home_address = requiredPrompt('Home address:');
                    if (home_address === null) return;

                    try {
                      await createParent({ first_name, last_name, email, phone_number, home_address });
                      window.alert('Parent created.');
                    } catch (e: any) {
                      window.alert(e.message);
                    }
                  }}
                >
                  <Text className="text-white font-semibold">+ Add Parent</Text>
                </TouchableOpacity>

                {parents.map((parent: any) => (
                  <View key={parent.parent_id} className="bg-white rounded-xl shadow-md p-5 mb-3">
                    <Text className="font-semibold text-gray-900">
                      {parent.first_name} {parent.last_name}
                    </Text>
                    <Text className="text-sm text-gray-600">{parent.email}</Text>
                    <Text className="text-sm text-gray-600">{parent.phone_number}</Text>
                    <Text className="text-sm text-gray-600">{parent.home_address}</Text>

                    <View className="flex-row gap-3 mt-4">
                      <TouchableOpacity
                        className="bg-amber-500 rounded px-4 py-2"
                        onPress={async () => {
                          const first_name = requiredPrompt('Edit first name:', parent.first_name);
                          if (first_name === null) return;
                          const last_name = requiredPrompt('Edit last name:', parent.last_name);
                          if (last_name === null) return;
                          const email = requiredPrompt('Edit email:', parent.email);
                          if (email === null) return;
                          const phone_number = requiredPrompt('Edit phone number:', parent.phone_number);
                          if (phone_number === null) return;
                          const home_address = requiredPrompt('Edit address:', parent.home_address);
                          if (home_address === null) return;

                          try {
                            await updateParent(parent.parent_id, {
                              first_name,
                              last_name,
                              email,
                              phone_number,
                              home_address,
                            });
                            window.alert('Parent updated.');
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
                          if (!window.confirm('Delete this parent?')) return;
                          try {
                            await deleteParent(parent.parent_id);
                            window.alert('Parent deleted.');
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
            )}

            {section === 'children' && (
              <View className="pb-8">
                <TouchableOpacity
                  className="bg-emerald-600 rounded px-4 py-3 items-center mb-4"
                  onPress={async () => {
                    const first_name = requiredPrompt('Child first name:');
                    if (first_name === null) return;
                    const last_name = requiredPrompt('Child last name:');
                    if (last_name === null) return;
                    const birthdate = requiredPrompt('Birthdate (YYYY-MM-DD):');
                    if (birthdate === null) return;

                    try {
                      await createChild({ first_name, last_name, birthdate });
                      window.alert('Child created.');
                    } catch (e: any) {
                      window.alert(e.message);
                    }
                  }}
                >
                  <Text className="text-white font-semibold">+ Add Child</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  className="bg-blue-600 rounded px-4 py-3 items-center mb-4"
                  onPress={async () => {
                    const childIdsText = window.prompt(
                      'Enter child IDs, comma separated.\nExample: 1,2,3'
                    );
                    if (childIdsText === null) return;

                    const child_ids = childIdsText
                      .split(',')
                      .map((x) => Number(x.trim()))
                      .filter((x) => !Number.isNaN(x));

                    if (child_ids.length === 0) {
                      window.alert('Please enter at least one valid child ID.');
                      return;
                    }

                    try {
                      await fetchParentsWithAllChildren(child_ids);
                    } catch (e: any) {
                      window.alert(e.message);
                    }
                  }}
                >
                  <Text className="text-white font-semibold">
                    Find Parents Assigned to All Selected Children
                  </Text>
                </TouchableOpacity>

                {divisionQueryRan && (
                  <View className="bg-white rounded-xl shadow-md p-5 mb-4">
                    <Text className="font-semibold text-gray-900 mb-3">
                      Parents Assigned to All Selected Children
                    </Text>

                    {divisionParents.length === 0 ? (
                      <Text className="text-sm text-gray-600">
                        No parent is assigned to all of the selected children.
                      </Text>
                    ) : (
                      divisionParents.map((parent: any) => (
                        <View key={parent.parent_id} className="mb-3">
                          <Text className="font-medium text-gray-900">
                            {parent.first_name} {parent.last_name}
                          </Text>
                          <Text className="text-sm text-gray-600">{parent.email}</Text>
                          <Text className="text-sm text-gray-600">{parent.phone_number}</Text>
                        </View>
                      ))
                    )}
                  </View>
                )}

                {children.map((child: any) => (
                  <View key={child.child_id} className="bg-white rounded-xl shadow-md p-5 mb-3">
                    <Text className="font-semibold text-gray-900">
                      {child.first_name} {child.last_name}
                    </Text>
                    <Text className="text-sm text-gray-600">
                      Birthdate: {new Date(child.birthdate).toLocaleDateString()}
                    </Text>
                    <Text className="text-sm text-gray-600 mt-1">
                      Parents: {child.parent_names || 'None'}
                    </Text>

                    <View className="flex-row flex-wrap gap-3 mt-4">
                      <TouchableOpacity
                        className="bg-amber-500 rounded px-4 py-2"
                        onPress={async () => {
                          const first_name = requiredPrompt('Edit first name:', child.first_name);
                          if (first_name === null) return;
                          const last_name = requiredPrompt('Edit last name:', child.last_name);
                          if (last_name === null) return;
                          const birthdate = requiredPrompt('Edit birthdate (YYYY-MM-DD):', String(child.birthdate).slice(0, 10));
                          if (birthdate === null) return;

                          try {
                            await updateChild(child.child_id, { first_name, last_name, birthdate });
                            window.alert('Child updated.');
                          } catch (e: any) {
                            window.alert(e.message);
                          }
                        }}
                      >
                        <Text className="text-white font-semibold">Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        className="bg-blue-600 rounded px-4 py-2"
                        onPress={async () => {
                          const parentIdText = requiredPrompt('Assign to parent_id:');
                          if (parentIdText === null) return;

                          try {
                            await assignChildToParent(child.child_id, Number(parentIdText));
                            window.alert('Assignment created.');
                          } catch (e: any) {
                            window.alert(e.message);
                          }
                        }}
                      >
                        <Text className="text-white font-semibold">Assign Parent</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        className="bg-gray-700 rounded px-4 py-2"
                        onPress={async () => {
                          const parentIdText = requiredPrompt('Remove which parent_id from this child?');
                          if (parentIdText === null) return;

                          try {
                            await unassignChildFromParent(child.child_id, Number(parentIdText));
                            window.alert('Assignment removed.');
                          } catch (e: any) {
                            window.alert(e.message);
                          }
                        }}
                      >
                        <Text className="text-white font-semibold">Unassign Parent</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        className="bg-red-600 rounded px-4 py-2"
                        onPress={async () => {
                          if (!window.confirm('Delete this child?')) return;
                          try {
                            await deleteChild(child.child_id);
                            window.alert('Child deleted.');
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
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}