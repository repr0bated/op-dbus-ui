import { Injectable, signal, computed } from '@angular/core';

// --- Types ---

export type ServiceStatus = 'active' | 'inactive' | 'error' | 'rebooting';

export interface SystemService {
  id: string;
  name: string;
  status: ServiceStatus;
  uptime: number;
  cpu: number;
}

export interface UserRecord {
  id: number;
  username: string;
  role: 'admin' | 'user' | 'guest';
  active: boolean;
}

export interface McpToolCall {
  id: string;
  toolName: string;
  args: any;
  timestamp: string;
  status: 'pending' | 'success' | 'failure';
  result?: any;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'tool';
  content: string;
  relatedToolId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class McpStateService {
  // --- Authoritative System State ---
  
  private _services = signal<SystemService[]>([
    { id: 'srv-1', name: 'Auth Gateway', status: 'active', uptime: 10420, cpu: 12 },
    { id: 'srv-2', name: 'Vector DB Shard 01', status: 'active', uptime: 42000, cpu: 45 },
    { id: 'srv-3', name: 'Payment Processor', status: 'error', uptime: 0, cpu: 0 },
    { id: 'srv-4', name: 'Log Aggregator', status: 'inactive', uptime: 0, cpu: 0 },
  ]);

  private _users = signal<UserRecord[]>([
    { id: 1, username: 'neo_anderson', role: 'admin', active: true },
    { id: 2, username: 'trinity_prime', role: 'admin', active: true },
    { id: 3, username: 'cypher_traitor', role: 'user', active: false },
  ]);

  private _toolLogs = signal<McpToolCall[]>([]);
  private _messages = signal<ChatMessage[]>([
    { role: 'assistant', content: 'System initialized. I am ready to manage the infrastructure via MCP tools.' }
  ]);
  private _isProcessing = signal<boolean>(false);

  // --- Exposed Signals ---

  readonly services = this._services.asReadonly();
  readonly users = this._users.asReadonly();
  readonly toolLogs = this._toolLogs.asReadonly();
  readonly messages = this._messages.asReadonly();
  readonly isProcessing = this._isProcessing.asReadonly();

  // --- "LLM" Logic (Simulated for Demo) ---

  async processUserMessage(message: string) {
    this._isProcessing.set(true);
    
    // 1. Add User Message
    this.addMessage('user', message);

    // Simulate "Thinking" delay
    await this.delay(800);

    // 2. Intent Recognition (Simulating LLM Tool Selection)
    const lowerMsg = message.toLowerCase();
    
    try {
      if (lowerMsg.includes('restart') || lowerMsg.includes('start') || lowerMsg.includes('stop')) {
        await this.handleServiceCommand(lowerMsg);
      } else if (lowerMsg.includes('user') || lowerMsg.includes('ban') || lowerMsg.includes('activate')) {
        await this.handleUserCommand(lowerMsg);
      } else if (lowerMsg.includes('status') || lowerMsg.includes('list')) {
         await this.handleStatusCheck();
      } else if (lowerMsg.includes('help')) {
        this.addMessage('assistant', `I can execute the following MCP tools on your behalf:
- restart_service (name)
- toggle_user_access (username)
- get_system_status ()

Try saying "Restart the Payment Processor" or "Ban cypher_traitor".`);
      } else {
        this.addMessage('assistant', "I didn't recognize a command that maps to my available tools. I can manage Services and Users.");
      }
    } catch (e) {
      this.addMessage('assistant', `Error executing operation: ${e}`);
    } finally {
      this._isProcessing.set(false);
    }
  }

  // --- Tool Implementations (The "Model Context Protocol" Targets) ---

  private async handleServiceCommand(msg: string) {
    const targetService = this.findTarget<SystemService>(this._services(), msg, s => s.name);
    
    if (!targetService) {
      this.addMessage('assistant', "I couldn't identify which service you are referring to. Please specify the exact service name.");
      return;
    }

    let action: 'start' | 'stop' | 'restart' = 'restart';
    if (msg.includes('stop')) action = 'stop';
    if (msg.includes('start')) action = 'start';

    // Call the Tool
    await this.executeTool('manage_service', { serviceId: targetService.id, action });
    
    // Contextual response based on result
    this.addMessage('assistant', `I have successfully executed the ${action} command on ${targetService.name}.`);
  }

  private async handleUserCommand(msg: string) {
    const targetUser = this.findTarget<UserRecord>(this._users(), msg, u => u.username);

    if (!targetUser) {
      this.addMessage('assistant', "User not found. Please provide a valid username.");
      return;
    }

    const shouldBan = msg.includes('ban') || msg.includes('deactivate');
    const shouldActivate = msg.includes('activate') || msg.includes('unban');

    if (!shouldBan && !shouldActivate) {
      this.addMessage('assistant', `I found user ${targetUser.username}, but I'm not sure if you want to activate or deactivate them.`);
      return;
    }

    const activeState = shouldActivate;
    
    await this.executeTool('update_user_status', { userId: targetUser.id, active: activeState });
    this.addMessage('assistant', `User ${targetUser.username} has been ${activeState ? 'activated' : 'deactivated'}.`);
  }

  private async handleStatusCheck() {
    await this.executeTool('get_diagnostics', {});
    const activeServices = this._services().filter(s => s.status === 'active').length;
    this.addMessage('assistant', `System diagnostics complete. ${activeServices} services are currently operational.`);
  }

  // --- The Core "MCP" Execution Engine ---

  private async executeTool(name: string, args: any): Promise<any> {
    const toolId = Math.random().toString(36).substring(7);
    const timestamp = new Date().toLocaleTimeString();

    // 1. Log Intention
    this._toolLogs.update(logs => [{
      id: toolId,
      toolName: name,
      args,
      timestamp,
      status: 'pending'
    }, ...logs]);

    // Simulate Network Latency
    await this.delay(600);

    // 2. Perform Mutation (The Authoritative State Change)
    let result: any = { success: true };

    switch (name) {
      case 'manage_service':
        this.mutateService(args.serviceId, args.action);
        result = { previousStatus: 'unknown', newStatus: args.action === 'stop' ? 'inactive' : 'active' };
        break;
      case 'update_user_status':
        this.mutateUser(args.userId, args.active);
        result = { userId: args.userId, active: args.active };
        break;
      case 'get_diagnostics':
        result = { 
          systemLoad: 0.45, 
          memory: '12GB/16GB', 
          warnings: this._services().filter(s => s.status === 'error').length 
        };
        break;
    }

    // 3. Log Result
    this._toolLogs.update(logs => logs.map(l => 
      l.id === toolId ? { ...l, status: 'success', result } : l
    ));

    return result;
  }

  // --- State Mutators ---

  private mutateService(id: string, action: 'start' | 'stop' | 'restart') {
    this._services.update(services => services.map(s => {
      if (s.id !== id) return s;
      
      if (action === 'stop') return { ...s, status: 'inactive', cpu: 0 };
      // Simulate restart/start
      return { ...s, status: 'active', cpu: Math.floor(Math.random() * 50) + 10, uptime: 1 };
    }));
  }

  private mutateUser(id: number, active: boolean) {
    this._users.update(users => users.map(u => 
      u.id === id ? { ...u, active } : u
    ));
  }

  // --- Helpers ---

  private addMessage(role: 'user' | 'assistant', content: string) {
    this._messages.update(msgs => [...msgs, { role, content }]);
  }

  private findTarget<T>(list: T[], msg: string, accessor: (item: T) => string): T | undefined {
    return list.find(item => msg.includes(accessor(item).toLowerCase()));
  }

  private delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}