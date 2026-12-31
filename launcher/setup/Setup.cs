// 🐭 WhiskerWood-Setup.exe: a friendly window around install.ps1 (which is packed inside).
// Built by build.ps1 with the C# compiler that comes with Windows, so only old C# here.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("WhiskerWood Setup")]
[assembly: AssemblyProduct("WhiskerWood")]
[assembly: AssemblyVersion("1.0.0.0")]

class Setup : Form
{
    readonly Label words = new Label();
    readonly Button go = new Button(), cancel = new Button();
    bool working, done;

    static string Home()
    {
        string h = Environment.GetEnvironmentVariable("WHISKERWOOD_HOME");
        return !string.IsNullOrEmpty(h) ? h : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "WhiskerWood");
    }

    // Runs install.ps1 in its own window (that's where the download progress shows). 0 = it worked.
    static int Install()
    {
        string dir = Path.Combine(Path.GetTempPath(), "WhiskerWood-Setup-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        string script = Path.Combine(dir, "install.ps1");
        using (Stream from = Assembly.GetExecutingAssembly().GetManifestResourceStream("install.ps1"))
        using (Stream to = File.Create(script)) from.CopyTo(to);
        var p = new ProcessStartInfo(Path.Combine(Environment.SystemDirectory, @"WindowsPowerShell\v1.0\powershell.exe"),
            "-NoProfile -ExecutionPolicy Bypass -File \"" + script + "\"");
        p.UseShellExecute = false; p.CreateNoWindow = Environment.GetEnvironmentVariable("WHISKERWOOD_QUIET") == "1";
        p.WorkingDirectory = dir;
        p.EnvironmentVariables["WHISKERWOOD_NO_START"] = "1"; // (the Play button starts it)
        using (Process run = Process.Start(p)) { run.WaitForExit(); return run.ExitCode; }
    }

    Setup()
    {
        bool have = File.Exists(Path.Combine(Home(), "WhiskerWood.vbs"));
        Text = "WhiskerWood Setup";
        AutoScaleMode = AutoScaleMode.Dpi;
        AutoScaleDimensions = new SizeF(96, 96);
        Font = new Font("Segoe UI", 10);
        BackColor = Color.White;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(500, 260);
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);

        var picture = new PictureBox { Location = new Point(24, 24), Size = new Size(96, 96), SizeMode = PictureBoxSizeMode.Zoom };
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("mouse.png")) picture.Image = new Bitmap(s);
        var title = new Label { Text = "WhiskerWood", Font = new Font("Segoe UI Semibold", 20), Location = new Point(136, 20), Size = new Size(340, 42) };
        words.Location = new Point(140, 66);
        words.Size = new Size(336, 130);
        words.Text = have
            ? "WhiskerWood is already on this computer, so this will update it.\n\nYour progress stays where it is. A spare copy also goes in your Documents folder, in \"WhiskerWood Backups\"."
            : "This downloads the game (about 100 MB) and puts it on your desktop.\n\nIt also adds Node.js and Git if they're missing. If Windows asks to allow Git, that's optional: it makes updates smaller.";
        go.Text = have ? "Update" : "Install";
        go.SetBounds(262, 212, 104, 32);
        cancel.Text = "Cancel";
        cancel.SetBounds(374, 212, 104, 32);
        go.Click += delegate { if (done) Play(); else Start(); };
        cancel.Click += delegate { Close(); };
        Controls.AddRange(new Control[] { picture, title, words, go, cancel });
        AcceptButton = go;
        CancelButton = cancel;
        FormClosing += delegate(object o, FormClosingEventArgs e) { if (working && e.CloseReason == CloseReason.UserClosing) e.Cancel = true; };
    }

    void Start()
    {
        working = true;
        go.Enabled = cancel.Enabled = false;
        words.Text = "Working on it...\n\nThe other window shows how it's going. This can take a few minutes.";
        new Thread(delegate()
        {
            int code;
            try { code = Install(); } catch (Exception) { code = 1; }
            BeginInvoke((MethodInvoker)delegate { Finish(code == 0); });
        }) { IsBackground = true }.Start();
    }

    void Finish(bool ok)
    {
        working = false;
        done = ok;
        words.Text = ok
            ? "All done!\n\nFrom now on, double-click the WhiskerWood mouse on your desktop. It updates itself."
            : "That didn't work, but your progress is safe.\n\nCheck your internet and try again.";
        go.Text = ok ? "Play" : "Try again";
        cancel.Text = "Close";
        go.Enabled = cancel.Enabled = true;
        Activate();
        go.Focus();
    }

    void Play()
    {
        Process.Start(Path.Combine(Environment.SystemDirectory, "wscript.exe"), "\"" + Path.Combine(Home(), "WhiskerWood.vbs") + "\"");
        Close();
    }

    [STAThread]
    static int Main(string[] args)
    {
        if (Array.IndexOf(args, "/quiet") >= 0) return Install(); // (for tests: no window of our own)
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Setup());
        return 0;
    }
}
