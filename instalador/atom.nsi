Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"

!define APP "Atom"
!define VER "3.10.0"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Atom"
!define OLDKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Caderno"

Name "${APP}"
OutFile "Atom-Instalador.exe"
InstallDir "$LOCALAPPDATA\Programs\Atom"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "Atom ${VER}"

VIProductVersion "3.10.0.0"
VIAddVersionKey /LANG=1046 "ProductName" "Atom"
VIAddVersionKey /LANG=1046 "FileDescription" "Instalador do Atom"
VIAddVersionKey /LANG=1046 "FileVersion" "${VER}"
VIAddVersionKey /LANG=1046 "ProductVersion" "${VER}"
VIAddVersionKey /LANG=1046 "LegalCopyright" "Uso pessoal"

!define MUI_ICON "atom.ico"
!define MUI_UNICON "atom.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "lateral.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "lateral.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "topo.bmp"
!define MUI_ABORTWARNING

!define MUI_WELCOMEPAGE_TITLE "Instalar o Atom"
!define MUI_WELCOMEPAGE_TEXT "Suas notas no estilo Discord, guardadas no seu computador.$\r$\n$\r$\nNão precisa ser administrador e não usa internet. Clique em Avançar para continuar."
!insertmacro MUI_PAGE_WELCOME
!define MUI_COMPONENTSPAGE_SMALLDESC
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Atom.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o Atom agora"
!define MUI_FINISHPAGE_TEXT "O Atom está instalado. Ele aparece no menu Iniciar.$\r$\n$\r$\nQuando você fechar a janela, ele continua perto do relógio. Para sair de vez, clique com o botão direito no ícone do átomo e escolha Sair."
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "PortugueseBR"

Function CheckWebView2
  ReadRegStr $0 HKLM "SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  ${If} $0 == ""
    ReadRegStr $0 HKLM "SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  ${EndIf}
  ${If} $0 == ""
    ReadRegStr $0 HKCU "Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  ${EndIf}
  ${If} $0 == ""
  ${OrIf} $0 == "0.0.0.0"
    MessageBox MB_YESNO|MB_ICONEXCLAMATION "O Atom precisa do componente WebView2 da Microsoft, que não foi encontrado neste computador (ele já vem no Windows 11).$\r$\n$\r$\nQuer abrir a página para baixá-lo? A instalação do Atom continua normalmente." /SD IDNO IDNO +2
    ExecShell "open" "https://developer.microsoft.com/microsoft-edge/webview2/"
  ${EndIf}
FunctionEnd

Section "Atom (obrigatório)" SecMain
  SectionIn RO
  nsExec::Exec 'taskkill /IM Atom.exe /F'
  nsExec::Exec 'taskkill /IM Caderno.exe /F'
  Sleep 800
  ; remove a versão antiga, que se chamava Caderno (as notas ficam e o Atom leva elas para a pasta nova)
  Delete "$LOCALAPPDATA\Programs\Caderno\Caderno.exe"
  Delete "$LOCALAPPDATA\Programs\Caderno\caderno.ico"
  Delete "$LOCALAPPDATA\Programs\Caderno\Desinstalar.exe"
  RMDir /r "$LOCALAPPDATA\Programs\Caderno\.tmp"
  RMDir "$LOCALAPPDATA\Programs\Caderno"
  Delete "$SMPROGRAMS\Caderno.lnk"
  Delete "$DESKTOP\Caderno.lnk"
  Delete "$SMSTARTUP\Caderno.lnk"
  DeleteRegKey HKCU "${OLDKEY}"
  SetOutPath "$INSTDIR\"
  File "Atom.exe"
  File "atom.ico"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortCut "$SMPROGRAMS\Atom.lnk" "$INSTDIR\Atom.exe" "" "$INSTDIR\atom.ico" 0
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "Atom"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "Atom"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\atom.ico"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${UNKEY}" "EstimatedSize" 3200
  Call CheckWebView2
  ; atualização automática (instalação silenciosa): abre o Atom de novo no final
  IfSilent 0 +2
  Exec '"$INSTDIR\Atom.exe"'
SectionEnd

Section "Atalho na área de trabalho" SecDesk
  CreateShortCut "$DESKTOP\Atom.lnk" "$INSTDIR\Atom.exe" "" "$INSTDIR\atom.ico" 0
SectionEnd

Section "Abrir junto com o Windows" SecStart
  CreateShortCut "$SMSTARTUP\Atom.lnk" "$INSTDIR\Atom.exe" "--minimizado" "$INSTDIR\atom.ico" 0
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecMain} "O programa em si."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecDesk} "Coloca o ícone do átomo na área de trabalho."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecStart} "Quando o computador liga, o Atom já fica pronto perto do relógio, sem abrir a janela."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
  nsExec::Exec 'taskkill /IM Atom.exe /F'
  Sleep 600
  Delete "$INSTDIR\Atom.exe"
  Delete "$INSTDIR\atom.ico"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir /r "$INSTDIR\.tmp"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Atom.lnk"
  Delete "$DESKTOP\Atom.lnk"
  Delete "$SMSTARTUP\Atom.lnk"
  DeleteRegKey HKCU "${UNKEY}"
  MessageBox MB_ICONINFORMATION "O Atom foi removido.$\r$\n$\r$\nSuas notas NÃO foram apagadas: elas continuam na pasta que aparece nas Configurações do Atom (por padrão, %APPDATA%\Atom\notas)."
SectionEnd
