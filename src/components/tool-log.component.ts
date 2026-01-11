
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { McpStateService } from '../services/mcp-state.service';

@Component({
  selector: 'app-tool-log',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col h-full bg-black/20">
      <div class="px-6 py-2 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
        <h3 class="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-emerald-500"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>
          MCP Execution Stream
        </h3>
        <span class="text-[10px] font-mono text-zinc-600">Protocol: JSON-RPC 2.0</span>
      </div>
      
      <div class="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-1">
        @if (mcp.toolLogs().length === 0) {
          <div class="h-full flex items-center justify-center text-zinc-700 italic">
            Waiting for tool calls...
          </div>
        }
        @for (log of mcp.toolLogs(); track log.id) {
          <div class="group border-l-2 pl-3 py-2 transition-all hover:bg-zinc-900/50"
               [class.border-emerald-500]="log.status === 'success'"
               [class.border-amber-500]="log.status === 'pending'"
               [class.border-red-500]="log.status === 'failure'">
            
            <div class="flex items-center gap-3 mb-1">
              <span class="text-zinc-500">[{{ log.timestamp }}]</span>
              <span class="font-bold text-emerald-400">{{ log.toolName }}</span>
              <span [class]="'ml-auto text-[10px] uppercase px-1.5 rounded ' + getStatusBadge(log.status)">
                {{ log.status }}
              </span>
            </div>
            
            <div class="text-zinc-400 pl-1">
              <span class="text-zinc-600 select-none">$ </span>
              <span class="text-indigo-300">params:</span> {{ log.args | json }}
            </div>
            
            @if (log.result) {
              <div class="text-zinc-400 pl-1 mt-1">
                <span class="text-zinc-600 select-none">> </span>
                <span class="text-emerald-300">return:</span> {{ log.result | json }}
              </div>
            }
          </div>
        }
      </div>
    </div>
  `
})
export class ToolLogComponent {
  mcp = inject(McpStateService);

  getStatusBadge(status: string): string {
    switch(status) {
      case 'success': return 'bg-emerald-950 text-emerald-400 border border-emerald-900';
      case 'pending': return 'bg-amber-950 text-amber-400 border border-amber-900 animate-pulse';
      case 'failure': return 'bg-red-950 text-red-400 border border-red-900';
      default: return 'bg-zinc-800 text-zinc-400';
    }
  }
}
