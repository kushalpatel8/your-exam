const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      © {new Date().getFullYear()} YourExam · UPSC &amp; GATE PYQ &amp; Expected Question Explorer
    </footer>
  );
};

export default Footer;
