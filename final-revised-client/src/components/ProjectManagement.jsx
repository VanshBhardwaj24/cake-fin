import React, { useState, useEffect } from 'react';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { 
  PlusIcon, 
  CalendarIcon, 
  UserGroupIcon, 
  ChartBarIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import { NETWORK, client, provider, cupcake_addr, meow_addr, MODULE_NAME } from '../setup/setup';

const mockProjects = [
  {
    id: 1,
    name: 'DeFi Portfolio Optimization',
    description: 'Optimize portfolio allocation across multiple DeFi protocols',
    status: 'In Progress',
    priority: 'High',
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    progress: 65,
    team: ['Alice Johnson', 'Bob Smith', 'Carol Davis'],
    budget: 50000,
    spent: 32000,
    tasks: [
      { id: 1, name: 'Research DeFi protocols', status: 'Completed', assignee: 'Alice Johnson', dueDate: '2024-12-10' },
      { id: 2, name: 'Analyze risk metrics', status: 'In Progress', assignee: 'Bob Smith', dueDate: '2024-12-15' },
      { id: 3, name: 'Implement rebalancing logic', status: 'Pending', assignee: 'Carol Davis', dueDate: '2024-12-20' },
      { id: 4, name: 'Test portfolio strategies', status: 'Pending', assignee: 'Alice Johnson', dueDate: '2024-12-25' }
    ],
    milestones: [
      { id: 1, name: 'Research Phase Complete', status: 'Completed', dueDate: '2024-12-10' },
      { id: 2, name: 'Analysis Phase Complete', status: 'In Progress', dueDate: '2024-12-15' },
      { id: 3, name: 'Implementation Complete', status: 'Pending', dueDate: '2024-12-25' },
      { id: 4, name: 'Testing Complete', status: 'Pending', dueDate: '2024-12-30' }
    ]
  },
  {
    id: 2,
    name: 'Yield Farming Strategy',
    description: 'Develop automated yield farming strategies for maximum returns',
    status: 'Planning',
    priority: 'Medium',
    startDate: '2024-12-15',
    endDate: '2025-01-15',
    progress: 20,
    team: ['David Wilson', 'Eva Brown'],
    budget: 30000,
    spent: 5000,
    tasks: [
      { id: 5, name: 'Market research', status: 'In Progress', assignee: 'David Wilson', dueDate: '2024-12-20' },
      { id: 6, name: 'Strategy design', status: 'Pending', assignee: 'Eva Brown', dueDate: '2024-12-25' }
    ],
    milestones: [
      { id: 5, name: 'Research Complete', status: 'In Progress', dueDate: '2024-12-20' },
      { id: 6, name: 'Strategy Design Complete', status: 'Pending', dueDate: '2024-12-25' }
    ]
  },
  {
    id: 3,
    name: 'Security Audit',
    description: 'Comprehensive security audit of smart contracts',
    status: 'Completed',
    priority: 'High',
    startDate: '2024-11-01',
    endDate: '2024-12-01',
    progress: 100,
    team: ['Frank Miller', 'Grace Lee'],
    budget: 25000,
    spent: 25000,
    tasks: [
      { id: 7, name: 'Code review', status: 'Completed', assignee: 'Frank Miller', dueDate: '2024-11-15' },
      { id: 8, name: 'Penetration testing', status: 'Completed', assignee: 'Grace Lee', dueDate: '2024-11-25' }
    ],
    milestones: [
      { id: 7, name: 'Code Review Complete', status: 'Completed', dueDate: '2024-11-15' },
      { id: 8, name: 'Penetration Testing Complete', status: 'Completed', dueDate: '2024-11-25' }
    ]
  }
];

export default function ProjectManagement() {
  const { connected, account, signAndSubmitTransaction } = useWallet();
  const [projects, setProjects] = useState(mockProjects);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({
    name: '',
    assignee: '',
    dueDate: '',
    priority: 'Medium'
  });
  const [filter, setFilter] = useState('All');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    loadProjects();
  }, [account?.address]);

  const loadProjects = async () => {
    try {
      if (!account?.address) return;
      
      const resource = await provider.getAccountResource(
        account.address,
        `${meow_addr}::${MODULE_NAME}::UserProjects`
      );
      
      if (resource?.data?.projects) {
        setProjects(resource.data.projects);
      }
    } catch (error) {
      console.log('Using mock project data');
    }
  };

  const createProject = async (projectData) => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    setIsUpdating(true);
    try {
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::create_project`,
        type_arguments: [],
        arguments: [
          projectData.name,
          projectData.description,
          projectData.priority,
          projectData.startDate,
          projectData.endDate,
          projectData.budget
        ],
      };

      const result = await signAndSubmitTransaction(payload);

      if (result?.hash) {
        await provider.waitForTransaction(result.hash);
        
        const newProject = {
          id: Date.now(),
          ...projectData,
          status: 'Planning',
          progress: 0,
          team: [],
          spent: 0,
          tasks: [],
          milestones: []
        };
        
        setProjects(prev => [...prev, newProject]);
        alert('Project created successfully!');
      }
    } catch (error) {
      console.error('Project creation failed:', error);
      alert(`Project creation failed: ${error.message || 'Unknown error occurred'}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const updateProjectStatus = async (projectId, newStatus) => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::update_project_status`,
        type_arguments: [],
        arguments: [projectId, newStatus],
      };

      const result = await signAndSubmitTransaction(payload);

      if (result?.hash) {
        await provider.waitForTransaction(result.hash);
        
        setProjects(prev => prev.map(project => 
          project.id === projectId 
            ? { ...project, status: newStatus }
            : project
        ));
        
        alert('Project status updated successfully!');
      }
    } catch (error) {
      console.error('Status update failed:', error);
      alert(`Status update failed: ${error.message || 'Unknown error occurred'}`);
    }
  };

  const addTask = async (projectId, taskData) => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::add_task`,
        type_arguments: [],
        arguments: [projectId, taskData.name, taskData.assignee, taskData.dueDate, taskData.priority],
      };

      const result = await signAndSubmitTransaction(payload);

      if (result?.hash) {
        await provider.waitForTransaction(result.hash);
        
        const newTask = {
          id: Date.now(),
          ...taskData,
          status: 'Pending'
        };
        
        setProjects(prev => prev.map(project => 
          project.id === projectId 
            ? { ...project, tasks: [...project.tasks, newTask] }
            : project
        ));
        
        alert('Task added successfully!');
      }
    } catch (error) {
      console.error('Task creation failed:', error);
      alert(`Task creation failed: ${error.message || 'Unknown error occurred'}`);
    }
  };

  const updateTaskStatus = async (projectId, taskId, newStatus) => {
    if (!connected || !account?.address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      const payload = {
        type: 'entry_function_payload',
        function: `${cupcake_addr}::${MODULE_NAME}::update_task_status`,
        type_arguments: [],
        arguments: [projectId, taskId, newStatus],
      };

      const result = await signAndSubmitTransaction(payload);

      if (result?.hash) {
        await provider.waitForTransaction(result.hash);
        
        setProjects(prev => prev.map(project => 
          project.id === projectId 
            ? {
                ...project,
                tasks: project.tasks.map(task => 
                  task.id === taskId 
                    ? { ...task, status: newStatus }
                    : task
                )
              }
            : project
        ));
        
        alert('Task status updated successfully!');
      }
    } catch (error) {
      console.error('Task update failed:', error);
      alert(`Task update failed: ${error.message || 'Unknown error occurred'}`);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'text-green-600 bg-green-100';
      case 'In Progress': return 'text-blue-600 bg-blue-100';
      case 'Planning': return 'text-yellow-600 bg-yellow-100';
      case 'On Hold': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTaskStatusIcon = (status) => {
    switch (status) {
      case 'Completed': return CheckCircleIcon;
      case 'In Progress': return ClockIcon;
      case 'Pending': return ExclamationTriangleIcon;
      default: return ClockIcon;
    }
  };

  const filteredProjects = projects.filter(project => {
    if (filter === 'All') return true;
    return project.status === filter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Project Management</h2>
          <p className="text-gray-600">Track and manage your investment projects</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          New Project
        </button>
      </div>

      {/* Project Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ChartBarIcon className="h-8 w-8 text-indigo-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Projects</dt>
                  <dd className="text-lg font-medium text-gray-900">{projects.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">In Progress</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {projects.filter(p => p.status === 'In Progress').length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircleIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Completed</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {projects.filter(p => p.status === 'Completed').length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UserGroupIcon className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Team Members</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {new Set(projects.flatMap(p => p.team)).size}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Projects */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Projects</h3>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Projects</option>
              <option value="Planning">Planning</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            {filteredProjects.map((project) => (
              <div key={project.id} className="border border-gray-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">{project.name}</h4>
                    <p className="text-sm text-gray-600">{project.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                      {project.status}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(project.priority)}`}>
                      {project.priority}
                    </span>
                    <button
                      onClick={() => setSelectedProject(project)}
                      className="p-1 text-gray-400 hover:text-gray-600"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{project.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>
                </div>

                {/* Project Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="text-sm">
                    <span className="text-gray-500">Start Date:</span>
                    <span className="ml-1 font-medium">{project.startDate}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-500">End Date:</span>
                    <span className="ml-1 font-medium">{project.endDate}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-500">Budget:</span>
                    <span className="ml-1 font-medium">${project.budget.toLocaleString()}</span>
                  </div>
                </div>

                {/* Team Members */}
                <div className="mb-4">
                  <span className="text-sm text-gray-500">Team: </span>
                  <div className="inline-flex flex-wrap gap-1">
                    {project.team.map((member, index) => (
                      <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {member}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tasks Preview */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900">Recent Tasks</span>
                    <button
                      onClick={() => {
                        setSelectedProject(project);
                        setShowTaskModal(true);
                      }}
                      className="text-sm text-indigo-600 hover:text-indigo-800"
                    >
                      View All
                    </button>
                  </div>
                  <div className="space-y-1">
                    {project.tasks.slice(0, 3).map((task) => {
                      const TaskIcon = getTaskStatusIcon(task.status);
                      return (
                        <div key={task.id} className="flex items-center text-sm">
                          <TaskIcon className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="flex-1">{task.name}</span>
                          <span className="text-gray-500">{task.assignee}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => updateProjectStatus(project.id, 'In Progress')}
                    disabled={project.status === 'In Progress'}
                    className="px-3 py-1 text-sm text-indigo-600 hover:text-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Start
                  </button>
                  <button
                    onClick={() => updateProjectStatus(project.id, 'Completed')}
                    disabled={project.status === 'Completed'}
                    className="px-3 py-1 text-sm text-green-600 hover:text-green-800 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Complete
                  </button>
                  <button
                    onClick={() => setSelectedProject(project)}
                    className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create Project Modal */}
      {showCreateModal && (
        <CreateProjectModal
          onClose={() => setShowCreateModal(false)}
          onCreate={createProject}
        />
      )}

      {/* Project Details Modal */}
      {selectedProject && (
        <ProjectDetailsModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onUpdateTask={updateTaskStatus}
          onAddTask={addTask}
        />
      )}

      {/* Task Modal */}
      {showTaskModal && selectedProject && (
        <TaskModal
          project={selectedProject}
          onClose={() => setShowTaskModal(false)}
          onAddTask={addTask}
        />
      )}
    </div>
  );
}

// Create Project Modal Component
function CreateProjectModal({ onClose, onCreate }) {
  const [projectData, setProjectData] = useState({
    name: '',
    description: '',
    priority: 'Medium',
    startDate: '',
    endDate: '',
    budget: 0
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate(projectData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Project</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Project Name</label>
              <input
                type="text"
                value={projectData.name}
                onChange={(e) => setProjectData(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={projectData.description}
                onChange={(e) => setProjectData(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                rows="3"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Priority</label>
                <select
                  value={projectData.priority}
                  onChange={(e) => setProjectData(prev => ({ ...prev, priority: e.target.value }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Budget</label>
                <input
                  type="number"
                  value={projectData.budget}
                  onChange={(e) => setProjectData(prev => ({ ...prev, budget: parseFloat(e.target.value) }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Date</label>
                <input
                  type="date"
                  value={projectData.startDate}
                  onChange={(e) => setProjectData(prev => ({ ...prev, startDate: e.target.value }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End Date</label>
                <input
                  type="date"
                  value={projectData.endDate}
                  onChange={(e) => setProjectData(prev => ({ ...prev, endDate: e.target.value }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
              >
                Create Project
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// Project Details Modal Component
function ProjectDetailsModal({ project, onClose, onUpdateTask, onAddTask }) {
  const [newTask, setNewTask] = useState({
    name: '',
    assignee: '',
    dueDate: '',
    priority: 'Medium'
  });

  const handleAddTask = (e) => {
    e.preventDefault();
    onAddTask(project.id, newTask);
    setNewTask({ name: '', assignee: '', dueDate: '', priority: 'Medium' });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900">{project.name}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Project Overview */}
            <div className="space-y-4">
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">Project Overview</h4>
                <p className="text-sm text-gray-600">{project.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{project.progress}%</div>
                  <div className="text-xs text-gray-500">Progress</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-lg font-bold text-green-600">${project.budget.toLocaleString()}</div>
                  <div className="text-xs text-gray-500">Budget</div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Status:</span>
                  <span className="font-medium">{project.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Priority:</span>
                  <span className="font-medium">{project.priority}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Start Date:</span>
                  <span className="font-medium">{project.startDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">End Date:</span>
                  <span className="font-medium">{project.endDate}</span>
                </div>
              </div>
            </div>

            {/* Tasks */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-gray-900">Tasks</h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {project.tasks.map((task) => {
                  const TaskIcon = getTaskStatusIcon(task.status);
                  return (
                    <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <TaskIcon className="h-4 w-4 mr-2 text-gray-400" />
                        <div>
                          <div className="text-sm font-medium">{task.name}</div>
                          <div className="text-xs text-gray-500">{task.assignee}</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">{task.dueDate}</span>
                        <select
                          value={task.status}
                          onChange={(e) => onUpdateTask(project.id, task.id, e.target.value)}
                          className="text-xs border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add Task Form */}
              <form onSubmit={handleAddTask} className="space-y-2">
                <input
                  type="text"
                  placeholder="Task name"
                  value={newTask.name}
                  onChange={(e) => setNewTask(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Assignee"
                    value={newTask.assignee}
                    onChange={(e) => setNewTask(prev => ({ ...prev, assignee: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                    required
                  />
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask(prev => ({ ...prev, dueDate: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full px-3 py-2 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700"
                >
                  Add Task
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Task Modal Component
function TaskModal({ project, onClose, onAddTask }) {
  const [newTask, setNewTask] = useState({
    name: '',
    assignee: '',
    dueDate: '',
    priority: 'Medium'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddTask(project.id, newTask);
    setNewTask({ name: '', assignee: '', dueDate: '', priority: 'Medium' });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Add Task to {project.name}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Task Name</label>
              <input
                type="text"
                value={newTask.name}
                onChange={(e) => setNewTask(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Assignee</label>
              <input
                type="text"
                value={newTask.assignee}
                onChange={(e) => setNewTask(prev => ({ ...prev, assignee: e.target.value }))}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Due Date</label>
                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask(prev => ({ ...prev, dueDate: e.target.value }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Priority</label>
                <select
                  value={newTask.priority}
                  onChange={(e) => setNewTask(prev => ({ ...prev, priority: e.target.value }))}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
              >
                Add Task
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// Helper function for task status icons
function getTaskStatusIcon(status) {
  switch (status) {
    case 'Completed': return CheckCircleIcon;
    case 'In Progress': return ClockIcon;
    case 'Pending': return ExclamationTriangleIcon;
    default: return ClockIcon;
  }
}
