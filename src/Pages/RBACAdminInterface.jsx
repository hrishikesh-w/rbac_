import React, { useState } from 'react';
import { Search, Users, Shield, ChevronDown, ChevronRight, Save, RefreshCw, UserPlus, Filter } from 'lucide-react';

const RBACAdminInterface = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [expandedModules, setExpandedModules] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [activeTab, setActiveTab] = useState('roles'); // 'roles', 'groups', 'users'
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);

  // Mock roles data
  const roles = [
    { id: 'admin', name: 'Admin', description: 'Full system access with all permissions', userCount: 2, color: 'purple' },
    { id: 'user', name: 'User', description: 'Standard user with limited permissions', userCount: 3, color: 'blue' }
  ];

  // Mock permission groups data
  const [permissionGroups, setPermissionGroups] = useState([
    { id: 1, name: 'Contract Managers', description: 'Full contract management permissions', userCount: 5, color: 'green' },
    { id: 2, name: 'Template Editors', description: 'Can create and edit templates', userCount: 8, color: 'orange' },
    { id: 3, name: 'Viewers Only', description: 'Read-only access to all modules', userCount: 12, color: 'gray' },
    { id: 4, name: 'Client Coordinators', description: 'Manage clients and their contracts', userCount: 6, color: 'pink' }
  ]);

  // Mock user data
  const [users, setUsers] = useState([
    { id: 1, name: 'John Smith', email: 'john.smith@company.com', role: 'Admin', groups: [1], status: 'Active', avatar: 'JS' },
    { id: 2, name: 'Sarah Johnson', email: 'sarah.j@company.com', role: 'User', groups: [1, 2], status: 'Active', avatar: 'SJ' },
    { id: 3, name: 'Mike Peters', email: 'mike.p@company.com', role: 'User', groups: [3], status: 'Active', avatar: 'MP' },
    { id: 4, name: 'Emily Davis', email: 'emily.d@company.com', role: 'Admin', groups: [], status: 'Active', avatar: 'ED' },
    { id: 5, name: 'Robert Wilson', email: 'robert.w@company.com', role: 'User', groups: [2, 4], status: 'Inactive', avatar: 'RW' },
  ]);

  // Permission structure based on your table
  const [permissions, setPermissions] = useState({
    dashboard: {
      label: 'Dashboard',
      permissions: { view: { admin: true, user: true } }
    },
    permissionGroups: {
      label: 'Permission Groups',
      permissions: {
        create: { admin: true, user: false },
        update: { admin: true, user: false },
        delete: { admin: true, user: false },
        view: { admin: true, user: true }
      }
    },
    categories: {
      label: 'Categories',
      permissions: {
        create: { admin: true, user: true },
        update: { admin: true, user: false },
        delete: { admin: true, user: false },
        view: { admin: true, user: true }
      }
    },
    templateRepository: {
      label: 'Template Repository',
      permissions: {
        update: { admin: true, user: false },
        delete: { admin: true, user: false },
        view: { admin: true, user: true }
      }
    },
    templates: {
      label: 'Templates',
      permissions: {
        createTemplate: { admin: true, user: false },
        update: { admin: true, user: false },
        delete: { admin: true, user: false },
        view: { admin: true, user: true }
      }
    },
    createContract: {
      label: 'Create Contract',
      permissions: {
        create: { admin: true, user: false }
      }
    },
    contractList: {
      label: 'Contract List',
      permissions: {
        update: { admin: true, user: false },
        delete: { admin: true, user: false },
        view: { admin: true, user: false },
        sendForApproval: { admin: true, user: false },
        showHistory: { admin: true, user: false },
        shareContract: { admin: true, user: false },
        managePermissions: { admin: true, user: false },
        addAmendment: { admin: true, user: false }
      }
    },
    myDetails: {
      label: 'Account - My Details',
      permissions: {
        update: { admin: true, user: true },
        view: { admin: true, user: true }
      }
    },
    companyDetails: {
      label: 'Account - Company Details',
      permissions: {
        update: { admin: true, user: false },
        view: { admin: true, user: true }
      }
    },
    staffList: {
      label: 'Staff List',
      permissions: {
        update: { admin: true, user: false },
        delete: { admin: true, user: false },
        inviteUser: { admin: true, user: false },
        view: { admin: true, user: true },
        changeRole: { admin: true, user: false },
        templatePermission: { admin: true, user: false },
        changeStatus: { admin: true, user: false }
      }
    },
    invitedUsersList: {
      label: 'Invited Users List',
      permissions: {
        delete: { admin: true, user: false },
        view: { admin: true, user: true }
      }
    },
    clients: {
      label: 'Clients',
      permissions: {
        add: { admin: true, user: true },
        update: { admin: true, user: false },
        changeStatus: { admin: true, user: false },
        viewClients: { admin: true, user: true },
        viewContracts: { admin: true, user: true }
      }
    },
    myTasks: {
      label: 'My Tasks',
      permissions: {
        activeContracts: { admin: true, user: true },
        archivedContracts: { admin: true, user: true },
        actionRequired: { admin: true, user: true }
      }
    },
    userDataMatrix: {
      label: 'User Data Matrix',
      permissions: {
        view: { admin: true, user: true }
      }
    },
    integrations: {
      label: 'Integrations (Autotask, etc.)',
      permissions: {
        addUpdateCredentials: { admin: true, user: true },
        viewData: { admin: true, user: true }
      }
    }
  });

  const [userPermissions, setUserPermissions] = useState({});
  const [rolePermissions, setRolePermissions] = useState({});
  const [groupPermissions, setGroupPermissions] = useState({});

  const toggleModule = (moduleKey) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleKey]: !prev[moduleKey]
    }));
  };

  const formatPermissionLabel = (key) => {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  };

  const togglePermission = (entityId, moduleKey, permKey, entityType = 'user') => {
    if (entityType === 'role') {
      setRolePermissions(prev => {
        const newPerms = { ...prev };
        if (!newPerms[entityId]) newPerms[entityId] = {};
        if (!newPerms[entityId][moduleKey]) newPerms[entityId][moduleKey] = {};
        
        newPerms[entityId][moduleKey][permKey] = !newPerms[entityId][moduleKey][permKey];
        return newPerms;
      });
    } else if (entityType === 'group') {
      setGroupPermissions(prev => {
        const newPerms = { ...prev };
        if (!newPerms[entityId]) newPerms[entityId] = {};
        if (!newPerms[entityId][moduleKey]) newPerms[entityId][moduleKey] = {};
        
        newPerms[entityId][moduleKey][permKey] = !newPerms[entityId][moduleKey][permKey];
        return newPerms;
      });
    } else {
      setUserPermissions(prev => {
        const newPerms = { ...prev };
        if (!newPerms[entityId]) newPerms[entityId] = {};
        if (!newPerms[entityId][moduleKey]) newPerms[entityId][moduleKey] = {};
        
        newPerms[entityId][moduleKey][permKey] = !newPerms[entityId][moduleKey][permKey];
        return newPerms;
      });
    }
    setHasChanges(true);
  };

  const getPermissionValue = (entityId, moduleKey, permKey, entityType = 'user') => {
    if (entityType === 'role') {
      if (rolePermissions[entityId]?.[moduleKey]?.[permKey] !== undefined) {
        return rolePermissions[entityId][moduleKey][permKey];
      }
      const roleKey = entityId.toLowerCase();
      return permissions[moduleKey]?.permissions[permKey]?.[roleKey] || false;
    } else if (entityType === 'group') {
      if (groupPermissions[entityId]?.[moduleKey]?.[permKey] !== undefined) {
        return groupPermissions[entityId][moduleKey][permKey];
      }
      return false;
    } else {
      const user = users.find(u => u.id === entityId);
      if (!user) return false;

      if (userPermissions[entityId]?.[moduleKey]?.[permKey] !== undefined) {
        return userPermissions[entityId][moduleKey][permKey];
      }

      const roleKey = user.role.toLowerCase();
      return permissions[moduleKey]?.permissions[permKey]?.[roleKey] || false;
    }
  };

  const saveChanges = () => {
    // Simulate API call
    setTimeout(() => {
      setHasChanges(false);
      alert('Permissions saved successfully!');
    }, 500);
  };

  const resetPermissions = () => {
    if (activeTab === 'roles' && selectedRole) {
      setRolePermissions(prev => {
        const newPerms = { ...prev };
        delete newPerms[selectedRole.id];
        return newPerms;
      });
    } else if (activeTab === 'groups' && selectedGroup) {
      setGroupPermissions(prev => {
        const newPerms = { ...prev };
        delete newPerms[selectedGroup.id];
        return newPerms;
      });
    } else if (activeTab === 'users' && selectedUser) {
      setUserPermissions(prev => {
        const newPerms = { ...prev };
        delete newPerms[selectedUser.id];
        return newPerms;
      });
    }
    setHasChanges(false);
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role.toLowerCase() === filterRole.toLowerCase();
    return matchesSearch && matchesRole;
  });

  const getSelectedEntity = () => {
    if (activeTab === 'roles') return selectedRole;
    if (activeTab === 'groups') return selectedGroup;
    return selectedUser;
  };

  const getEntityType = () => {
    if (activeTab === 'roles') return 'role';
    if (activeTab === 'groups') return 'group';
    return 'user';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Permission Management</h1>
                <p className="text-sm text-gray-500">Manage role-based access control for users</p>
              </div>
            </div>
            {hasChanges && (
              <div className="flex gap-2">
                <button
                  onClick={resetPermissions}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset
                </button>
                <button
                  onClick={saveChanges}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* User List Sidebar */}
          <div className="col-span-4 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  {activeTab === 'roles' ? 'Roles' : activeTab === 'groups' ? 'Permission Groups' : 'Users'}
                </h2>
                <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                  <UserPlus className="w-5 h-5" />
                </button>
              </div>
              
              {/* Tabs */}
              <div className="flex gap-1 mb-4 bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => {
                    setActiveTab('roles');
                    setSelectedUser(null);
                    setSelectedGroup(null);
                    setSelectedRole(null);
                  }}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    activeTab === 'roles' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Roles
                </button>
                <button
                  onClick={() => {
                    setActiveTab('groups');
                    setSelectedUser(null);
                    setSelectedGroup(null);
                    setSelectedRole(null);
                  }}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    activeTab === 'groups' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Groups
                </button>
                <button
                  onClick={() => {
                    setActiveTab('users');
                    setSelectedUser(null);
                    setSelectedGroup(null);
                    setSelectedRole(null);
                  }}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    activeTab === 'users' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Users
                </button>
              </div>

              {/* Search - Only for Users tab */}
              {activeTab === 'users' && (
                <>
                  <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Role Filter */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFilterRole('all')}
                      className={`flex-1 px-3 py-1.5 text-sm rounded-lg ${
                        filterRole === 'all' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setFilterRole('admin')}
                      className={`flex-1 px-3 py-1.5 text-sm rounded-lg ${
                        filterRole === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      Admin
                    </button>
                    <button
                      onClick={() => setFilterRole('user')}
                      className={`flex-1 px-3 py-1.5 text-sm rounded-lg ${
                        filterRole === 'user' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      User
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Content List */}
            <div className="overflow-y-auto max-h-[calc(100vh-320px)]">
              {/* Roles List */}
              {activeTab === 'roles' && roles.map((role) => (
                <div
                  key={role.id}
                  onClick={() => setSelectedRole(role)}
                  className={`p-4 border-b border-gray-200 cursor-pointer transition-colors ${
                    selectedRole?.id === role.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br from-${role.color}-500 to-${role.color}-600 flex items-center justify-center text-white`}>
                      <Shield className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-900">{role.name}</p>
                        <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
                          {role.userCount} users
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 truncate">{role.description}</p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Groups List */}
              {activeTab === 'groups' && permissionGroups.map((group) => (
                <div
                  key={group.id}
                  onClick={() => setSelectedGroup(group)}
                  className={`p-4 border-b border-gray-200 cursor-pointer transition-colors ${
                    selectedGroup?.id === group.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br from-${group.color}-500 to-${group.color}-600 flex items-center justify-center text-white`}>
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-900">{group.name}</p>
                        <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
                          {group.userCount} users
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 truncate">{group.description}</p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Users List */}
              {activeTab === 'users' && filteredUsers.map((user) => (
                <div
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`p-4 border-b border-gray-200 cursor-pointer transition-colors ${
                    selectedUser?.id === user.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold">
                      {user.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900 truncate">{user.name}</p>
                        <span className={`px-2 py-0.5 text-xs rounded-full ${
                          user.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {user.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 truncate">{user.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                          user.role === 'Admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {user.role}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Permissions Panel */}
          <div className="col-span-8 bg-white rounded-lg shadow-sm border border-gray-200">
            {getSelectedEntity() ? (
              <>
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {activeTab === 'roles' && (
                        <>
                          <div className={`w-12 h-12 rounded-lg bg-gradient-to-br from-${selectedRole.color}-500 to-${selectedRole.color}-600 flex items-center justify-center text-white`}>
                            <Shield className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-xl font-semibold text-gray-900">{selectedRole.name} Role</h3>
                            <p className="text-sm text-gray-500">{selectedRole.description}</p>
                          </div>
                        </>
                      )}
                      {activeTab === 'groups' && (
                        <>
                          <div className={`w-12 h-12 rounded-lg bg-gradient-to-br from-${selectedGroup.color}-500 to-${selectedGroup.color}-600 flex items-center justify-center text-white`}>
                            <Users className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-xl font-semibold text-gray-900">{selectedGroup.name}</h3>
                            <p className="text-sm text-gray-500">{selectedGroup.description}</p>
                          </div>
                        </>
                      )}
                      {activeTab === 'users' && (
                        <>
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold text-lg">
                            {selectedUser.avatar}
                          </div>
                          <div>
                            <h3 className="text-xl font-semibold text-gray-900">{selectedUser.name}</h3>
                            <p className="text-sm text-gray-500">{selectedUser.email}</p>
                          </div>
                        </>
                      )}
                    </div>
                    {activeTab === 'users' && (
                      <span className={`px-3 py-1.5 text-sm font-medium rounded-lg ${
                        selectedUser.role === 'Admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {selectedUser.role}
                      </span>
                    )}
                    {(activeTab === 'roles' || activeTab === 'groups') && (
                      <span className="px-3 py-1.5 text-sm font-medium rounded-lg bg-gray-100 text-gray-700">
                        {activeTab === 'roles' ? selectedRole.userCount : selectedGroup.userCount} users
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-6 overflow-y-auto max-h-[calc(100vh-320px)]">
                  <div className="space-y-3">
                    {Object.entries(permissions).map(([moduleKey, module]) => (
                      <div key={moduleKey} className="border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => toggleModule(moduleKey)}
                          className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 flex items-center justify-between transition-colors"
                        >
                          <span className="font-medium text-gray-900">{module.label}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-gray-500">
                              {Object.keys(module.permissions).length} permissions
                            </span>
                            {expandedModules[moduleKey] ? (
                              <ChevronDown className="w-5 h-5 text-gray-600" />
                            ) : (
                              <ChevronRight className="w-5 h-5 text-gray-600" />
                            )}
                          </div>
                        </button>

                        {expandedModules[moduleKey] && (
                          <div className="p-4 bg-white space-y-2">
                            {Object.entries(module.permissions).map(([permKey, permValue]) => {
                              const entityId = activeTab === 'roles' ? selectedRole.id : 
                                              activeTab === 'groups' ? selectedGroup.id : 
                                              selectedUser.id;
                              const entityType = getEntityType();
                              const isEnabled = getPermissionValue(entityId, moduleKey, permKey, entityType);
                              return (
                                <label
                                  key={permKey}
                                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer group"
                                >
                                  <span className="text-sm text-gray-700 font-medium">
                                    {formatPermissionLabel(permKey)}
                                  </span>
                                  <div className="relative">
                                    <input
                                      type="checkbox"
                                      checked={isEnabled}
                                      onChange={() => togglePermission(entityId, moduleKey, permKey, entityType)}
                                      className="sr-only"
                                    />
                                    <div className={`w-11 h-6 rounded-full transition-colors ${
                                      isEnabled ? 'bg-blue-600' : 'bg-gray-300'
                                    }`}>
                                      <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${
                                        isEnabled ? 'translate-x-6' : 'translate-x-0.5'
                                      } mt-0.5`} />
                                    </div>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No {activeTab === 'roles' ? 'Role' : activeTab === 'groups' ? 'Group' : 'User'} Selected
                  </h3>
                  <p className="text-gray-500">
                    Select a {activeTab === 'roles' ? 'role' : activeTab === 'groups' ? 'group' : 'user'} from the list to manage permissions
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RBACAdminInterface;