
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { McpStateService } from '../services/mcp-state.service';

@Component({
  selector: 'app-system-monitor',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      <!-- Services Panel -->
      <div class="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
        <div class="px-4 py-3 border-b border-zinc-800 bg-zinc-950/50 flex justify-between items-center">
          <h2 class="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-indigo-400"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>
            Infrastructure Services
          </h2>
          <span class="text-xs font-mono text-zinc-500">{{mcp.services().length}} Nodes</span>
        </div>
        <div class="p-4 space-y-3">
          @for (svc of mcp.services(); track svc.id) {
            <div class="flex items-center justify-between p-3 rounded bg-zinc-950/50 border border-zinc-800/50 hover:border-zinc-700 transition-colors group">
              <div class="flex items-center gap-3">
                <div [class]="'w-2 h-2 rounded-full ' + getStatusColor(svc.status)"></div>
                <div>
                  <div class="text-sm font-medium text-zinc-200">{{ svc.name }}</div>
                  <div class="text-xs text-zinc-500 font-mono">{{ svc.id }}</div>
                </div>
              </div>
              <div class="text-right">
                <div class="text-xs font-mono text-zinc-400">CPU: {{ svc.cpu }}%</div>
                <div class="text-[10px] text-zinc-600 font-mono">UP: {{ formatUptime(svc.uptime) }}</div>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- User Directory -->
      <div class="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
        <div class="px-4 py-3 border-b border-zinc-800 bg-zinc-950/50 flex justify-between items-center">
          <h2 class="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-orange-400"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            User Directory
          </h2>
          <span class="text-xs font-mono text-zinc-500">IAM Role Based</span>
        </div>
        <div class="p-4 space-y-3">
          @for (user of mcp.users(); track user.id) {
            <div class="flex items-center justify-between p-3 rounded bg-zinc-950/50 border border-zinc-800/50">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-500 border border-zinc-700">
                  {{ user.username.substring(0,2).toUpperCase() }}
                </div>
                <div>
                  <div class="text-sm font-medium text-zinc-200 flex items-center gap-2">
                    {{ user.username }}
                    @if (!user.active) {
                      <span class="text-[10px] bg-red-900/30 text-red-400 px-1.5 py-0.5 rounded border border-red-900/50">BANNED</span>
                    }
                  </div>
                  <div class="text-xs text-zinc-500 capitalize">{{ user.role }}</div>
                </div>
              </div>
              <div class="flex flex-col items-end gap-1">
                 <div [class]="'text-[10px] px-2 py-0.5 rounded-full font-medium ' + (user.active ? 'bg-emerald-900/20 text-emerald-400' : 'bg-zinc-800 text-zinc-500')">
                  {{ user.active ? 'Active' : 'Inactive' }}
                 </div>
              </div>
            </div>
          }
        </div>
      </div>

    </div>
  `
})
export class SystemMonitorComponent {
  mcp = inject(McpStateService);

  getStatusColor(status: string): string {
    switch (status) {
      case 'active': return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]';
      case 'error': return 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]';
      case 'inactive': return 'bg-zinc-600';
      default: return 'bg-amber-500 animate-pulse';
    }
  }

  formatUptime(seconds: number): string {
    if (seconds === 0) return 'OFFLINE';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  }
}
