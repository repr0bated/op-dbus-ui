
import { Component, ElementRef, ViewChild, AfterViewChecked, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { McpStateService } from '../services/mcp-state.service';

@Component({
  selector: 'app-chat-interface',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col h-full">
      <!-- Chat History -->
      <div class="flex-1 overflow-y-auto p-4 space-y-6" #scrollContainer>
        @for (msg of mcp.messages(); track $index) {
          <div [class]="msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'">
            <div [class]="'max-w-[85%] rounded-lg p-3 text-sm leading-relaxed ' + 
              (msg.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-br-none' 
                : 'bg-zinc-800 text-zinc-200 rounded-bl-none border border-zinc-700')">
              
              <div class="flex items-center gap-2 mb-1 opacity-50 text-xs font-mono uppercase">
                <span [class]="msg.role === 'user' ? 'text-emerald-200' : 'text-zinc-400'">
                  {{ msg.role === 'user' ? 'Operator' : 'Agent' }}
                </span>
              </div>
              
              <div class="whitespace-pre-wrap">{{ msg.content }}</div>
            </div>
          </div>
        }
        
        @if (mcp.isProcessing()) {
          <div class="flex justify-start">
            <div class="bg-zinc-800 border border-zinc-700 rounded-lg p-3 rounded-bl-none flex items-center gap-2">
              <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></div>
              <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-75"></div>
              <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-150"></div>
              <span class="text-xs text-zinc-500 ml-2 font-mono">Analyzing Intent & Choosing Tool...</span>
            </div>
          </div>
        }
      </div>

      <!-- Input Area -->
      <div class="p-4 border-t border-zinc-800 bg-zinc-900">
        <div class="relative">
          <input 
            #msgInput
            type="text" 
            [(ngModel)]="userInput" 
            (keyup.enter)="sendMessage()"
            [disabled]="mcp.isProcessing()"
            placeholder="Type a command (e.g., 'Restart Auth Gateway')..."
            class="w-full bg-zinc-950 border border-zinc-700 text-white rounded-md pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 font-mono transition-all"
          />
          <button 
            (click)="sendMessage()"
            [disabled]="!userInput.trim() || mcp.isProcessing()"
            class="absolute right-2 top-2 p-1.5 text-zinc-400 hover:text-emerald-500 disabled:opacity-30 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </div>
        <div class="mt-2 text-[10px] text-zinc-500 font-mono text-center">
          MCP Enabled • LLM Decision Engine Active
        </div>
      </div>
    </div>
  `
})
export class ChatInterfaceComponent implements AfterViewChecked {
  mcp = inject(McpStateService);
  userInput = '';
  
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  @ViewChild('msgInput') private msgInput!: ElementRef;

  sendMessage() {
    if (!this.userInput.trim() || this.mcp.isProcessing()) return;
    const msg = this.userInput;
    this.userInput = '';
    this.mcp.processUserMessage(msg);
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch(err) { }
  }
}
