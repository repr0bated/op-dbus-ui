
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ChatInterfaceComponent } from './components/chat-interface.component';
import { SystemMonitorComponent } from './components/system-monitor.component';
import { ToolLogComponent } from './components/tool-log.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ChatInterfaceComponent, SystemMonitorComponent, ToolLogComponent],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {}
